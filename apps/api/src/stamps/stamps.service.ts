import { HttpStatus, Injectable } from "@nestjs/common";
import type {
  AddFragranceRequest,
  AddFragranceResult,
  CreateStampRequest,
  ExistingStamp,
  Fragrance,
  FragranceSearchResult,
  MoveStampRequest,
  Stamp,
  StampArtwork,
  StampStatus,
  UpdateStampRequest,
} from "@scend/contracts";
import { and, asc, desc, eq, inArray, min, sql } from "drizzle-orm";
import type { SessionUser } from "../auth/session-user.ts";
import { CatalogService } from "../catalog/catalog.service.ts";
import { DatabaseService } from "../database/database.service.ts";
import type { DatabaseTransaction } from "../database/database-types.ts";
import { ApiException } from "../errors/api.exception.ts";
import { findUniqueViolation } from "../errors/find-postgres-error.ts";
import { ImagesService, type StampImagesCheck } from "../images/images.service.ts";
import { DiaryEntriesService } from "./diary-entries.service.ts";
import { lockCollectionOrder } from "./helpers/lock-collection-order.ts";
import { AFTER_STAMP_UNAVAILABLE_ERROR, placeAfter } from "./helpers/place-after.ts";
import { STAMP_NOT_FOUND_ERROR } from "./helpers/stamp-not-found.ts";
import { WearsService } from "./wears.service.ts";
import {
  PHOTO_IMAGE_ID_UNIQUE,
  PICTURE_IMAGE_ID_UNIQUE,
  stampPhotos,
  stamps,
  USER_ID_FRAGRANCE_ID_UNIQUE,
} from "./stamps.schema.ts";

type StampRow = typeof stamps.$inferSelect;

type StampPhotoRow = typeof stampPhotos.$inferSelect;

type ApiErrorDetails = ConstructorParameters<typeof ApiException>;

type ImageCheckFailure = Exclude<StampImagesCheck["status"], "usable">;

type StampDetails = {
  fragrancesById: Map<Fragrance["id"], Fragrance>;
  photosByStampId: Map<StampRow["id"], StampPhotoRow[]>;
  urlsByImageId: Map<StampRow["pictureImageId"], string>;
};

const FRAGRANCE_UNAVAILABLE_ERROR: ApiErrorDetails = [
  HttpStatus.BAD_REQUEST,
  "FRAGRANCE_UNAVAILABLE",
  "fragranceId must be a shared fragrance or one of yours",
];

const IMAGE_CHECK_ERRORS: Record<ImageCheckFailure, ApiErrorDetails> = {
  picture_unavailable: [
    HttpStatus.BAD_REQUEST,
    "PICTURE_UNAVAILABLE",
    "pictureImageId must be one of your stamp pictures",
  ],
  photo_unavailable: [
    HttpStatus.CONFLICT,
    "PHOTO_UNAVAILABLE",
    "This photo is no longer available",
  ],
  photo_is_not_a_photo: [HttpStatus.BAD_REQUEST, "NOT_A_PHOTO", "photoImageIds must be photos"],
};

const PICTURE_IN_USE_ERROR: ApiErrorDetails = [
  HttpStatus.BAD_REQUEST,
  "PICTURE_IN_USE",
  "This stamp picture is already used by a stamp",
];

const UNIQUE_VIOLATION_ERRORS: Partial<Record<string, ApiErrorDetails>> = {
  [PICTURE_IMAGE_ID_UNIQUE]: PICTURE_IN_USE_ERROR,
  [PHOTO_IMAGE_ID_UNIQUE]: [
    HttpStatus.BAD_REQUEST,
    "PHOTO_IN_USE",
    "This photo is already used by another stamp",
  ],
  [USER_ID_FRAGRANCE_ID_UNIQUE]: [
    HttpStatus.CONFLICT,
    "FRAGRANCE_ALREADY_STAMPED",
    "You already have a stamp for this fragrance",
  ],
};

async function findFirstPosition(tx: DatabaseTransaction, userId: SessionUser["id"]) {
  const [row] = await tx
    .select({ position: min(stamps.position) })
    .from(stamps)
    .where(and(eq(stamps.userId, userId), eq(stamps.status, "saved")));

  return (row?.position ?? 1) - 1;
}

function toUniqueViolationException(error: unknown) {
  const constraint = findUniqueViolation(error);
  const details = constraint ? UNIQUE_VIOLATION_ERRORS[constraint] : undefined;

  return details ? new ApiException(...details) : undefined;
}

function findPhotos(tx: DatabaseTransaction, stampIds: StampRow["id"][]) {
  return tx
    .select()
    .from(stampPhotos)
    .where(inArray(stampPhotos.stampId, stampIds))
    .orderBy(asc(stampPhotos.position));
}

async function findImageIds(tx: DatabaseTransaction, stamp: StampRow) {
  const photos = await findPhotos(tx, [stamp.id]);

  return [stamp.pictureImageId, ...photos.map((photo) => photo.imageId)];
}

async function insertPhotos(
  tx: DatabaseTransaction,
  stampId: StampRow["id"],
  imageIds: StampArtwork["photoImageIds"],
) {
  if (imageIds.length === 0) {
    return;
  }

  await tx
    .insert(stampPhotos)
    .values(imageIds.map((imageId, position) => ({ stampId, imageId, position })));
}

function toArtworkImageIds({ pictureImageId, photoImageIds }: StampArtwork) {
  return [pictureImageId, ...photoImageIds];
}

function toStampPhotos(
  row: StampRow,
  { photosByStampId, urlsByImageId }: StampDetails,
): Stamp["photos"] {
  return (photosByStampId.get(row.id) ?? []).map(({ imageId }) => {
    const url = urlsByImageId.get(imageId);

    if (!url) {
      throw new Error(`Stamp ${row.id} has no link to its photo ${imageId}`);
    }

    return { id: imageId, url };
  });
}

function toExistingStamp(
  row: Pick<StampRow, "id" | "status" | "design" | "pictureImageId">,
  urlsByImageId: StampDetails["urlsByImageId"],
): ExistingStamp {
  const thumbnailUrl = urlsByImageId.get(row.pictureImageId);

  if (!thumbnailUrl) {
    throw new Error(`Stamp ${row.id} is missing its picture`);
  }

  return {
    id: row.id,
    status: row.status,
    thumbnailUrl,
    design: {
      backgroundColor: row.design.backgroundColor,
      edge: row.design.edge,
      frame: row.design.frame,
      texts: row.design.texts,
    },
  };
}

function toStamp(row: StampRow, details: StampDetails): Stamp {
  const fragrance = details.fragrancesById.get(row.fragranceId);
  const thumbnailUrl = details.urlsByImageId.get(row.pictureImageId);

  if (!fragrance || !thumbnailUrl) {
    throw new Error(`Stamp ${row.id} is missing its fragrance or picture`);
  }

  return {
    id: row.id,
    status: row.status,
    design: row.design,
    fragrance,
    thumbnailUrl,
    photos: toStampPhotos(row, details),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

@Injectable()
export class StampsService {
  constructor(
    private readonly database: DatabaseService,
    private readonly catalog: CatalogService,
    private readonly images: ImagesService,
    private readonly diaryEntries: DiaryEntriesService,
    private readonly wears: WearsService,
  ) {}

  private async loadDetails(
    tx: DatabaseTransaction,
    userId: SessionUser["id"],
    rows: StampRow[],
  ): Promise<StampDetails> {
    const photos = await findPhotos(
      tx,
      rows.map((row) => row.id),
    );

    const [fragrancesById, urlsByImageId] = await Promise.all([
      this.catalog.findFragrancesById(tx, userId, [...new Set(rows.map((row) => row.fragranceId))]),
      this.images.createDisplayUrls(tx, [
        ...rows.map((row) => row.pictureImageId),
        ...photos.map((photo) => photo.imageId),
      ]),
    ]);

    return {
      fragrancesById,
      photosByStampId: Map.groupBy(photos, (photo) => photo.stampId),
      urlsByImageId,
    };
  }

  async describeStamps(
    tx: DatabaseTransaction,
    userId: SessionUser["id"],
    rows: StampRow[],
  ): Promise<Stamp[]> {
    const details = await this.loadDetails(tx, userId, rows);

    return rows.map((row) => toStamp(row, details));
  }

  private findStampsByFragranceId(userId: SessionUser["id"], fragranceIds: Fragrance["id"][]) {
    return this.database.db.transaction(
      async (tx) => {
        const rows = await tx
          .select({
            id: stamps.id,
            status: stamps.status,
            design: stamps.design,
            fragranceId: stamps.fragranceId,
            pictureImageId: stamps.pictureImageId,
          })
          .from(stamps)
          .where(and(eq(stamps.userId, userId), inArray(stamps.fragranceId, fragranceIds)));

        if (rows.length === 0) {
          return new Map<Fragrance["id"], ExistingStamp>();
        }

        const urlsByImageId = await this.images.createDisplayUrls(
          tx,
          rows.map((row) => row.pictureImageId),
        );

        return new Map(
          rows.map((row) => [row.fragranceId, toExistingStamp(row, urlsByImageId)] as const),
        );
      },
      { isolationLevel: "repeatable read", accessMode: "read only" },
    );
  }

  private async ensureUsableImages(
    tx: DatabaseTransaction,
    userId: SessionUser["id"],
    artwork: StampArtwork,
  ) {
    const imageCheck = await this.images.checkStampImages(tx, userId, artwork);

    if (imageCheck.status !== "usable") {
      throw new ApiException(...IMAGE_CHECK_ERRORS[imageCheck.status]);
    }
  }

  private async insertStamp(userId: SessionUser["id"], request: CreateStampRequest) {
    try {
      return await this.database.db.transaction(async (tx) => {
        if (request.status === "saved") {
          await lockCollectionOrder(tx, userId);
        }

        await this.ensureUsableImages(tx, userId, request.artwork);

        const [row] = await tx
          .insert(stamps)
          .values({
            userId,
            fragranceId: request.fragranceId,
            status: request.status,
            design: request.artwork.design,
            pictureImageId: request.artwork.pictureImageId,
            position: request.status === "saved" ? await findFirstPosition(tx, userId) : null,
          })
          .returning();

        if (!row) {
          throw new Error("The new stamp wasn't returned");
        }

        await insertPhotos(tx, row.id, request.artwork.photoImageIds);

        return toStamp(row, await this.loadDetails(tx, userId, [row]));
      });
    } catch (error) {
      throw toUniqueViolationException(error) ?? error;
    }
  }

  private async findChangedPosition(
    tx: DatabaseTransaction,
    userId: SessionUser["id"],
    previous: StampRow,
    status: UpdateStampRequest["status"],
  ) {
    if (status === "draft") {
      return null;
    }

    if (status === "saved" && previous.status === "draft") {
      return findFirstPosition(tx, userId);
    }

    return undefined;
  }

  private async saveChanges(
    userId: SessionUser["id"],
    id: Stamp["id"],
    changes: UpdateStampRequest,
  ) {
    try {
      return await this.database.db.transaction(async (tx) => {
        if (changes.status !== undefined) {
          await lockCollectionOrder(tx, userId);
        }

        const [previous] = await tx
          .select()
          .from(stamps)
          .where(and(eq(stamps.id, id), eq(stamps.userId, userId)))
          .for("update");

        if (!previous) {
          throw new ApiException(...STAMP_NOT_FOUND_ERROR);
        }

        if (changes.artwork?.pictureImageId === previous.pictureImageId) {
          throw new ApiException(...PICTURE_IN_USE_ERROR);
        }

        const previousImageIds = await findImageIds(tx, previous);

        if (changes.artwork) {
          await this.images.lockImages(tx, userId, [
            ...previousImageIds,
            ...toArtworkImageIds(changes.artwork),
          ]);
          await this.ensureUsableImages(tx, userId, changes.artwork);
          await tx.delete(stampPhotos).where(eq(stampPhotos.stampId, id));
          await insertPhotos(tx, id, changes.artwork.photoImageIds);
        }

        const [updated] = await tx
          .update(stamps)
          .set({
            status: changes.status,
            position: await this.findChangedPosition(tx, userId, previous, changes.status),
            design: changes.artwork?.design,
            pictureImageId: changes.artwork?.pictureImageId,
          })
          .where(eq(stamps.id, id))
          .returning();

        if (!updated) {
          throw new Error(`Stamp ${id} wasn't returned after its update`);
        }

        const keptImageIds = changes.artwork
          ? toArtworkImageIds(changes.artwork)
          : previousImageIds;
        const releasedKeys = await this.images.releaseImages(
          tx,
          previousImageIds.filter((imageId) => !keptImageIds.includes(imageId)),
        );

        return {
          stamp: toStamp(updated, await this.loadDetails(tx, userId, [updated])),
          releasedKeys,
        };
      });
    } catch (error) {
      throw toUniqueViolationException(error) ?? error;
    }
  }

  listStamps(userId: SessionUser["id"], status: StampStatus, limit?: number) {
    const isListed = and(eq(stamps.userId, userId), eq(stamps.status, status));

    return this.database.db.transaction(
      async (tx) => {
        const query = tx
          .select()
          .from(stamps)
          .where(isListed)
          .orderBy(
            ...(status === "saved"
              ? [asc(stamps.position), asc(stamps.id)]
              : [desc(stamps.updatedAt), desc(stamps.id)]),
          );
        const [rows, total] = await Promise.all([
          limit === undefined ? query : query.limit(limit),
          tx.$count(stamps, isListed),
        ]);
        return { items: await this.describeStamps(tx, userId, rows), total };
      },
      { isolationLevel: "repeatable read", accessMode: "read only" },
    );
  }

  getStamp(userId: SessionUser["id"], id: Stamp["id"]) {
    return this.database.db.transaction(
      async (tx) => {
        const [row] = await tx
          .select()
          .from(stamps)
          .where(and(eq(stamps.id, id), eq(stamps.userId, userId)));

        if (!row) {
          throw new ApiException(...STAMP_NOT_FOUND_ERROR);
        }

        return toStamp(row, await this.loadDetails(tx, userId, [row]));
      },
      { isolationLevel: "repeatable read", accessMode: "read only" },
    );
  }

  async searchFragrances(
    userId: SessionUser["id"],
    query: string,
  ): Promise<FragranceSearchResult[]> {
    const found = await this.catalog.searchFragrances(userId, query);

    if (found.length === 0) {
      return [];
    }

    const stampsByFragranceId = await this.findStampsByFragranceId(
      userId,
      found.map((fragrance) => fragrance.id),
    );

    return found.map((fragrance) => ({
      fragrance,
      stamp: stampsByFragranceId.get(fragrance.id) ?? null,
    }));
  }

  async addFragrance(
    userId: SessionUser["id"],
    request: AddFragranceRequest,
  ): Promise<AddFragranceResult> {
    const { outcome, fragrance } = await this.catalog.addFragrance(userId, request);

    if (outcome === "added") {
      return { outcome, fragrance, stamp: null };
    }

    const stampsByFragranceId = await this.findStampsByFragranceId(userId, [fragrance.id]);

    return { outcome, fragrance, stamp: stampsByFragranceId.get(fragrance.id) ?? null };
  }

  async createStamp(userId: SessionUser["id"], request: CreateStampRequest) {
    if (!(await this.catalog.isUsableFragrance(userId, request.fragranceId))) {
      throw new ApiException(...FRAGRANCE_UNAVAILABLE_ERROR);
    }

    return this.insertStamp(userId, request);
  }

  async updateStamp(userId: SessionUser["id"], id: Stamp["id"], changes: UpdateStampRequest) {
    const { stamp, releasedKeys } = await this.saveChanges(userId, id, changes);

    await this.images.deleteFiles(releasedKeys);

    return stamp;
  }

  async moveStamp(userId: SessionUser["id"], id: Stamp["id"], { afterId }: MoveStampRequest) {
    await this.database.db.transaction(async (tx) => {
      await lockCollectionOrder(tx, userId);

      const rows = await tx
        .select({ id: stamps.id })
        .from(stamps)
        .where(and(eq(stamps.userId, userId), eq(stamps.status, "saved")))
        .orderBy(asc(stamps.position), asc(stamps.id));
      const ids = rows.map((row) => row.id);

      if (!ids.includes(id)) {
        throw new ApiException(...STAMP_NOT_FOUND_ERROR);
      }

      if (afterId !== null && (afterId === id || !ids.includes(afterId))) {
        throw new ApiException(...AFTER_STAMP_UNAVAILABLE_ERROR);
      }

      const ordered = placeAfter(ids, id, afterId);

      await tx.execute(sql`
        update ${stamps} set position = places.position
        from unnest(${sql.param(ordered)}::uuid[]) with ordinality as places(id, position)
        where ${stamps.id} = places.id
      `);
    });
  }

  async deleteStamp(userId: SessionUser["id"], id: Stamp["id"]) {
    const releasedKeys = await this.database.db.transaction(async (tx) => {
      const [stamp] = await tx
        .select()
        .from(stamps)
        .where(and(eq(stamps.id, id), eq(stamps.userId, userId)))
        .for("update");

      if (!stamp) {
        throw new ApiException(...STAMP_NOT_FOUND_ERROR);
      }

      const diaryImageIds = await this.diaryEntries.deleteEntriesOfStamp(tx, id);

      await this.wears.removeStampFromWears(tx, id);

      const imageIds = [...(await findImageIds(tx, stamp)), ...diaryImageIds];

      await this.images.lockImages(tx, userId, imageIds);
      await tx.delete(stamps).where(eq(stamps.id, id));

      return this.images.releaseImages(tx, imageIds);
    });

    await this.images.deleteFiles(releasedKeys);
  }
}
