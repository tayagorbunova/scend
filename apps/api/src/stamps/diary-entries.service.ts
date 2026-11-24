import { HttpStatus, Injectable } from "@nestjs/common";
import type { DiaryEntry, Stamp, WriteDiaryEntryRequest } from "@scend/contracts";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import type { SessionUser } from "../auth/session-user.ts";
import { DatabaseService } from "../database/database.service.ts";
import type { DatabaseTransaction } from "../database/database-types.ts";
import { ApiException } from "../errors/api.exception.ts";
import { findUniqueViolation } from "../errors/find-postgres-error.ts";
import { ImagesService } from "../images/images.service.ts";
import {
  DIARY_PHOTO_IMAGE_ID_UNIQUE,
  diaryEntries,
  diaryEntryPhotos,
} from "./diary-entries.schema.ts";
import { STAMP_NOT_FOUND_ERROR } from "./helpers/stamp-not-found.ts";
import { stamps } from "./stamps.schema.ts";

type EntryRow = typeof diaryEntries.$inferSelect;

type ApiErrorDetails = ConstructorParameters<typeof ApiException>;

const ENTRY_NOT_FOUND_ERROR: ApiErrorDetails = [
  HttpStatus.NOT_FOUND,
  "DIARY_ENTRY_NOT_FOUND",
  "Diary entry not found",
];

const PHOTO_UNAVAILABLE_ERROR: ApiErrorDetails = [
  HttpStatus.BAD_REQUEST,
  "DIARY_PHOTO_UNAVAILABLE",
  "photoImageIds must be your diary photos",
];

const PHOTO_IN_USE_ERROR: ApiErrorDetails = [
  HttpStatus.BAD_REQUEST,
  "DIARY_PHOTO_IN_USE",
  "This photo is already in another diary entry",
];

function toPhotoInUseException(error: unknown) {
  return findUniqueViolation(error) === DIARY_PHOTO_IMAGE_ID_UNIQUE
    ? new ApiException(...PHOTO_IN_USE_ERROR)
    : undefined;
}

@Injectable()
export class DiaryEntriesService {
  constructor(
    private readonly database: DatabaseService,
    private readonly images: ImagesService,
  ) {}

  private async ensureOwnStamp(
    tx: DatabaseTransaction,
    userId: SessionUser["id"],
    stampId: Stamp["id"],
    lock: "lock" | "read",
  ) {
    const query = tx
      .select({ id: stamps.id })
      .from(stamps)
      .where(and(eq(stamps.id, stampId), eq(stamps.userId, userId)));
    const [stamp] = lock === "lock" ? await query.for("update") : await query;

    if (!stamp) {
      throw new ApiException(...STAMP_NOT_FOUND_ERROR);
    }
  }

  private async lockEntry(tx: DatabaseTransaction, stampId: Stamp["id"], entryId: EntryRow["id"]) {
    const [entry] = await tx
      .select()
      .from(diaryEntries)
      .where(and(eq(diaryEntries.id, entryId), eq(diaryEntries.stampId, stampId)))
      .for("update");

    if (!entry) {
      throw new ApiException(...ENTRY_NOT_FOUND_ERROR);
    }

    return entry;
  }

  private async findPhotoImageIds(tx: DatabaseTransaction, entryIds: EntryRow["id"][]) {
    const rows = await tx
      .select({ imageId: diaryEntryPhotos.imageId })
      .from(diaryEntryPhotos)
      .where(inArray(diaryEntryPhotos.entryId, entryIds));

    return rows.map((row) => row.imageId);
  }

  private async ensureUsablePhotos(
    tx: DatabaseTransaction,
    userId: SessionUser["id"],
    imageIds: string[],
  ) {
    if (!(await this.images.areOwnDiaryPhotos(tx, userId, imageIds))) {
      throw new ApiException(...PHOTO_UNAVAILABLE_ERROR);
    }
  }

  private async insertPhotos(tx: DatabaseTransaction, entryId: EntryRow["id"], imageIds: string[]) {
    if (imageIds.length === 0) {
      return;
    }

    await tx
      .insert(diaryEntryPhotos)
      .values(imageIds.map((imageId, position) => ({ entryId, imageId, position })));
  }

  private async toEntries(tx: DatabaseTransaction, rows: EntryRow[]): Promise<DiaryEntry[]> {
    if (rows.length === 0) {
      return [];
    }

    const photoRows = await tx
      .select()
      .from(diaryEntryPhotos)
      .where(
        inArray(
          diaryEntryPhotos.entryId,
          rows.map((row) => row.id),
        ),
      )
      .orderBy(asc(diaryEntryPhotos.position));
    const photosById = await this.images.createDiaryPhotos(
      tx,
      photoRows.map((row) => row.imageId),
    );

    return rows.map((row) => ({
      id: row.id,
      text: row.text,
      photos: photoRows
        .filter((photoRow) => photoRow.entryId === row.id)
        .map((photoRow) => {
          const photo = photosById.get(photoRow.imageId);

          if (!photo) {
            throw new Error(`Diary entry ${row.id} is missing its photo ${photoRow.imageId}`);
          }

          return photo;
        }),
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    }));
  }

  private async toEntry(tx: DatabaseTransaction, row: EntryRow | undefined) {
    const [entry] = row ? await this.toEntries(tx, [row]) : [];

    if (!entry) {
      throw new Error("The diary entry wasn't returned");
    }

    return entry;
  }

  listEntries(userId: SessionUser["id"], stampId: Stamp["id"]) {
    return this.database.db.transaction(
      async (tx) => {
        await this.ensureOwnStamp(tx, userId, stampId, "read");

        const rows = await tx
          .select()
          .from(diaryEntries)
          .where(eq(diaryEntries.stampId, stampId))
          .orderBy(desc(diaryEntries.createdAt), desc(diaryEntries.id));

        return this.toEntries(tx, rows);
      },
      { isolationLevel: "repeatable read", accessMode: "read only" },
    );
  }

  async createEntry(
    userId: SessionUser["id"],
    stampId: Stamp["id"],
    request: WriteDiaryEntryRequest,
  ) {
    try {
      return await this.database.db.transaction(async (tx) => {
        await this.ensureOwnStamp(tx, userId, stampId, "lock");
        await this.ensureUsablePhotos(tx, userId, request.photoImageIds);

        const [row] = await tx
          .insert(diaryEntries)
          .values({ stampId, text: request.text })
          .returning();

        if (!row) {
          throw new Error("The new diary entry wasn't returned");
        }

        await this.insertPhotos(tx, row.id, request.photoImageIds);

        return this.toEntry(tx, row);
      });
    } catch (error) {
      throw toPhotoInUseException(error) ?? error;
    }
  }

  async updateEntry(
    userId: SessionUser["id"],
    stampId: Stamp["id"],
    entryId: EntryRow["id"],
    request: WriteDiaryEntryRequest,
  ) {
    try {
      const { entry, releasedKeys } = await this.database.db.transaction(async (tx) => {
        await this.ensureOwnStamp(tx, userId, stampId, "lock");
        await this.lockEntry(tx, stampId, entryId);

        const previousImageIds = await this.findPhotoImageIds(tx, [entryId]);

        await this.images.lockImages(tx, userId, [...previousImageIds, ...request.photoImageIds]);
        await this.ensureUsablePhotos(tx, userId, request.photoImageIds);
        await tx.delete(diaryEntryPhotos).where(eq(diaryEntryPhotos.entryId, entryId));

        const [row] = await tx
          .update(diaryEntries)
          .set({ text: request.text })
          .where(eq(diaryEntries.id, entryId))
          .returning();

        await this.insertPhotos(tx, entryId, request.photoImageIds);

        const removedImageIds = previousImageIds.filter(
          (imageId) => !request.photoImageIds.includes(imageId),
        );

        return {
          entry: await this.toEntry(tx, row),
          releasedKeys: await this.images.releaseImages(tx, removedImageIds),
        };
      });

      await this.images.deleteFiles(releasedKeys);

      return entry;
    } catch (error) {
      throw toPhotoInUseException(error) ?? error;
    }
  }

  async deleteEntry(userId: SessionUser["id"], stampId: Stamp["id"], entryId: EntryRow["id"]) {
    const releasedKeys = await this.database.db.transaction(async (tx) => {
      await this.ensureOwnStamp(tx, userId, stampId, "lock");
      await this.lockEntry(tx, stampId, entryId);

      const imageIds = await this.findPhotoImageIds(tx, [entryId]);

      await this.images.lockImages(tx, userId, imageIds);
      await tx.delete(diaryEntries).where(eq(diaryEntries.id, entryId));

      return this.images.releaseImages(tx, imageIds);
    });

    await this.images.deleteFiles(releasedKeys);
  }

  async deleteEntriesOfStamp(tx: DatabaseTransaction, stampId: Stamp["id"]) {
    const entries = await tx
      .select({ id: diaryEntries.id })
      .from(diaryEntries)
      .where(eq(diaryEntries.stampId, stampId));

    if (entries.length === 0) {
      return [];
    }

    const imageIds = await this.findPhotoImageIds(
      tx,
      entries.map((entry) => entry.id),
    );

    await tx.delete(diaryEntries).where(eq(diaryEntries.stampId, stampId));

    return imageIds;
  }
}
