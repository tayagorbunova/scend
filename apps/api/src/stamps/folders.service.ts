import { HttpStatus, Injectable } from "@nestjs/common";
import type { Folder, FolderSummaryList, WriteFolderRequest } from "@scend/contracts";
import { and, asc, count, desc, eq, inArray, lte, notInArray, sql } from "drizzle-orm";
import type { SessionUser } from "../auth/index.ts";
import { DatabaseService, type DatabaseTransaction } from "../database/index.ts";
import { ApiException } from "../errors/index.ts";
import { folders, folderStamps } from "./folders.schema.ts";
import { lockSavedStamps } from "./helpers/lock-saved-stamps.ts";
import { stamps } from "./stamps.schema.ts";
import { StampsService } from "./stamps.service.ts";

type FolderRow = typeof folders.$inferSelect;

type ApiErrorDetails = ConstructorParameters<typeof ApiException>;

const LATEST_STAMPS_COUNT = 6;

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
      .orderBy(desc(stamps.updatedAt), desc(stamps.id));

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
            rank: sql<number>`row_number() over (partition by ${folderStamps.folderId} order by ${folderStamps.addedAt} desc, ${stamps.updatedAt} desc, ${stamps.id} desc)`.as(
              "rank",
            ),
          })
          .from(folderStamps)
          .innerJoin(stamps, isSavedStamp)
          .where(inArray(folderStamps.folderId, folderIds))
          .as("ranked");
        const latestRows = await tx
          .select({ folderId: ranked.folderId, stamp: stamps })
          .from(ranked)
          .innerJoin(stamps, eq(stamps.id, ranked.stampId))
          .where(lte(ranked.rank, LATEST_STAMPS_COUNT))
          .orderBy(asc(ranked.rank));
        const latestStamps = await this.stamps.describeStamps(
          tx,
          userId,
          latestRows.map((latestRow) => latestRow.stamp),
        );

        return {
          items: rows.map((row) => ({
            id: row.id,
            name: row.name,
            color: row.color,
            total: totals.find((total) => total.folderId === row.id)?.total ?? 0,
            latestStamps: latestStamps.filter((_, index) => latestRows[index]?.folderId === row.id),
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

      if (request.stampIds.length > 0) {
        await tx
          .insert(folderStamps)
          .values(request.stampIds.map((stampId) => ({ folderId: row.id, stampId })));
      }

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

      if (request.stampIds.length > 0) {
        await tx
          .insert(folderStamps)
          .values(request.stampIds.map((stampId) => ({ folderId, stampId })))
          .onConflictDoNothing();
      }

      return this.toFolder(tx, userId, row);
    });
  }

  async deleteFolder(userId: SessionUser["id"], folderId: FolderRow["id"]) {
    await this.database.db.transaction(async (tx) => {
      await this.findFolder(tx, userId, folderId, "update");
      await tx.delete(folders).where(eq(folders.id, folderId));
    });
  }
}
