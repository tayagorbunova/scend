import { HttpStatus, Injectable } from "@nestjs/common";
import type {
  Folder,
  FolderSummaryList,
  MoveStampRequest,
  Stamp,
  WriteFolderRequest,
} from "@scend/contracts";
import { and, asc, count, eq, inArray, lte, min, notInArray, sql } from "drizzle-orm";
import type { SessionUser } from "../auth/session-user.ts";
import { DatabaseService } from "../database/database.service.ts";
import type { DatabaseTransaction } from "../database/database-types.ts";
import { ApiException } from "../errors/api.exception.ts";
import { folders, folderStamps } from "./folders.schema.ts";
import { lockSavedStamps } from "./helpers/lock-saved-stamps.ts";
import { AFTER_STAMP_UNAVAILABLE_ERROR, placeAfter } from "./helpers/place-after.ts";
import { STAMP_NOT_FOUND_ERROR } from "./helpers/stamp-not-found.ts";
import { stamps } from "./stamps.schema.ts";
import { StampsService } from "./stamps.service.ts";

type FolderRow = typeof folders.$inferSelect;

type ApiErrorDetails = ConstructorParameters<typeof ApiException>;

const PREVIEW_STAMPS_COUNT = 6;

const FOLDER_NOT_FOUND_ERROR: ApiErrorDetails = [
  HttpStatus.NOT_FOUND,
  "FOLDER_NOT_FOUND",
  "Folder not found",
];

const STAMP_UNAVAILABLE_ERROR: ApiErrorDetails = [
  HttpStatus.BAD_REQUEST,
  "FOLDER_STAMP_UNAVAILABLE",
  "stampIds must be your saved stamps",
];

const isSavedStamp = and(eq(stamps.id, folderStamps.stampId), eq(stamps.status, "saved"));

function sortByCollection(tx: DatabaseTransaction, stampIds: Stamp["id"][]) {
  return tx
    .select({ id: stamps.id })
    .from(stamps)
    .where(inArray(stamps.id, stampIds))
    .orderBy(asc(stamps.position), asc(stamps.id));
}

@Injectable()
export class FoldersService {
  constructor(
    private readonly database: DatabaseService,
    private readonly stamps: StampsService,
  ) {}

  private async findFolder(
    tx: DatabaseTransaction,
    userId: SessionUser["id"],
    folderId: FolderRow["id"],
    lock: "update" | null,
  ) {
    const query = tx
      .select()
      .from(folders)
      .where(and(eq(folders.id, folderId), eq(folders.userId, userId)));
    const [row] = lock ? await query.for(lock) : await query;

    if (!row) {
      throw new ApiException(...FOLDER_NOT_FOUND_ERROR);
    }

    return row;
  }

  private async addStamps(
    tx: DatabaseTransaction,
    folderId: FolderRow["id"],
    stampIds: Stamp["id"][],
  ) {
    const existing = await tx
      .select({ id: folderStamps.stampId })
      .from(folderStamps)
      .where(eq(folderStamps.folderId, folderId));
    const added = stampIds.filter((id) => !existing.some((row) => row.id === id));

    if (added.length === 0) {
      return;
    }

    const [first] = await tx
      .select({ position: min(folderStamps.position) })
      .from(folderStamps)
      .where(eq(folderStamps.folderId, folderId));
    const start = (first?.position ?? 1) - added.length;
    const sorted = await sortByCollection(tx, added);

    await tx
      .insert(folderStamps)
      .values(
        sorted.map((stamp, index) => ({ folderId, stampId: stamp.id, position: start + index })),
      );
  }

  private async toFolder(
    tx: DatabaseTransaction,
    userId: SessionUser["id"],
    row: FolderRow,
  ): Promise<Folder> {
    const stampRows = await tx
      .select({ stamp: stamps })
      .from(folderStamps)
      .innerJoin(stamps, isSavedStamp)
      .where(eq(folderStamps.folderId, row.id))
      .orderBy(asc(folderStamps.position), asc(stamps.id));

    return {
      id: row.id,
      name: row.name,
      color: row.color,
      stamps: await this.stamps.describeStamps(
        tx,
        userId,
        stampRows.map((stampRow) => stampRow.stamp),
      ),
    };
  }

  listFolders(userId: SessionUser["id"]): Promise<FolderSummaryList> {
    return this.database.db.transaction(
      async (tx) => {
        const rows = await tx
          .select()
          .from(folders)
          .where(eq(folders.userId, userId))
          .orderBy(asc(folders.createdAt), asc(folders.id));

        if (rows.length === 0) {
          return { items: [] };
        }

        const folderIds = rows.map((row) => row.id);
        const totals = await tx
          .select({ folderId: folderStamps.folderId, total: count() })
          .from(folderStamps)
          .innerJoin(stamps, isSavedStamp)
          .where(inArray(folderStamps.folderId, folderIds))
          .groupBy(folderStamps.folderId);
        const ranked = tx
          .select({
            folderId: folderStamps.folderId,
            stampId: folderStamps.stampId,
            rank: sql<number>`row_number() over (partition by ${folderStamps.folderId} order by ${folderStamps.position}, ${stamps.id})`.as(
              "rank",
            ),
          })
          .from(folderStamps)
          .innerJoin(stamps, isSavedStamp)
          .where(inArray(folderStamps.folderId, folderIds))
          .as("ranked");
        const previewRows = await tx
          .select({ folderId: ranked.folderId, stamp: stamps })
          .from(ranked)
          .innerJoin(stamps, eq(stamps.id, ranked.stampId))
          .where(lte(ranked.rank, PREVIEW_STAMPS_COUNT))
          .orderBy(asc(ranked.rank));
        const previewStamps = await this.stamps.describeStamps(
          tx,
          userId,
          previewRows.map((previewRow) => previewRow.stamp),
        );

        return {
          items: rows.map((row) => ({
            id: row.id,
            name: row.name,
            color: row.color,
            total: totals.find((total) => total.folderId === row.id)?.total ?? 0,
            previewStamps: previewStamps.filter(
              (_, index) => previewRows[index]?.folderId === row.id,
            ),
          })),
        };
      },
      { isolationLevel: "repeatable read", accessMode: "read only" },
    );
  }

  getFolder(userId: SessionUser["id"], folderId: FolderRow["id"]) {
    return this.database.db.transaction(
      async (tx) => this.toFolder(tx, userId, await this.findFolder(tx, userId, folderId, null)),
      { isolationLevel: "repeatable read", accessMode: "read only" },
    );
  }

  createFolder(userId: SessionUser["id"], request: WriteFolderRequest) {
    return this.database.db.transaction(async (tx) => {
      await lockSavedStamps(tx, userId, request.stampIds, STAMP_UNAVAILABLE_ERROR);

      const [row] = await tx
        .insert(folders)
        .values({ userId, name: request.name, color: request.color })
        .returning();

      if (!row) {
        throw new Error("The new folder wasn't returned");
      }

      await this.addStamps(tx, row.id, request.stampIds);

      return this.toFolder(tx, userId, row);
    });
  }

  updateFolder(userId: SessionUser["id"], folderId: FolderRow["id"], request: WriteFolderRequest) {
    return this.database.db.transaction(async (tx) => {
      await this.findFolder(tx, userId, folderId, "update");
      await lockSavedStamps(tx, userId, request.stampIds, STAMP_UNAVAILABLE_ERROR);

      const [row] = await tx
        .update(folders)
        .set({ name: request.name, color: request.color })
        .where(eq(folders.id, folderId))
        .returning();

      if (!row) {
        throw new Error(`Folder ${folderId} wasn't returned after its update`);
      }

      await tx.delete(folderStamps).where(
        and(
          eq(folderStamps.folderId, folderId),
          inArray(
            folderStamps.stampId,
            tx
              .select({ id: stamps.id })
              .from(stamps)
              .where(
                and(
                  eq(stamps.status, "saved"),
                  request.stampIds.length > 0 ? notInArray(stamps.id, request.stampIds) : undefined,
                ),
              ),
          ),
        ),
      );

      await this.addStamps(tx, folderId, request.stampIds);

      return this.toFolder(tx, userId, row);
    });
  }

  async moveStamp(
    userId: SessionUser["id"],
    folderId: FolderRow["id"],
    stampId: Stamp["id"],
    { afterId }: MoveStampRequest,
  ) {
    await this.database.db.transaction(async (tx) => {
      await this.findFolder(tx, userId, folderId, "update");

      const rows = await tx
        .select({ id: folderStamps.stampId })
        .from(folderStamps)
        .innerJoin(stamps, isSavedStamp)
        .where(eq(folderStamps.folderId, folderId))
        .orderBy(asc(folderStamps.position), asc(stamps.id));
      const ids = rows.map((row) => row.id);

      if (!ids.includes(stampId)) {
        throw new ApiException(...STAMP_NOT_FOUND_ERROR);
      }

      if (afterId !== null && (afterId === stampId || !ids.includes(afterId))) {
        throw new ApiException(...AFTER_STAMP_UNAVAILABLE_ERROR);
      }

      await tx.execute(sql`
        update ${folderStamps} set position = places.position
        from unnest(${sql.param(placeAfter(ids, stampId, afterId))}::uuid[]) with ordinality as places(id, position)
        where ${folderStamps.folderId} = ${folderId} and ${folderStamps.stampId} = places.id
      `);
    });
  }

  async deleteFolder(userId: SessionUser["id"], folderId: FolderRow["id"]) {
    await this.database.db.transaction(async (tx) => {
      await this.findFolder(tx, userId, folderId, "update");
      await tx.delete(folders).where(eq(folders.id, folderId));
    });
  }
}
