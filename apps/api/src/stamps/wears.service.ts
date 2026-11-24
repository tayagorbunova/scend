import { HttpStatus, Injectable } from "@nestjs/common";
import {
  WEARS_PAGE_SIZE,
  type Stamp,
  type Wear,
  type WearPage,
  type WriteWearRequest,
} from "@scend/contracts";
import { and, asc, desc, eq, exists, inArray, notExists, sql } from "drizzle-orm";
import type { SessionUser } from "../auth/session-user.ts";
import { DatabaseService } from "../database/database.service.ts";
import type { DatabaseTransaction } from "../database/database-types.ts";
import { ApiException } from "../errors/api.exception.ts";
import { lockSavedStamps } from "./helpers/lock-saved-stamps.ts";
import { decodeWearCursor, encodeWearCursor } from "./helpers/wear-cursor.ts";
import { wears, wearStamps } from "./wears.schema.ts";

type WearRow = typeof wears.$inferSelect;

type WearListQuery = {
  cursor: string | undefined;
  stampId: Stamp["id"] | undefined;
};

type ApiErrorDetails = ConstructorParameters<typeof ApiException>;

const WEAR_NOT_FOUND_ERROR: ApiErrorDetails = [
  HttpStatus.NOT_FOUND,
  "WEAR_NOT_FOUND",
  "Wear not found",
];

const STAMP_UNAVAILABLE_ERROR: ApiErrorDetails = [
  HttpStatus.BAD_REQUEST,
  "WEAR_STAMP_UNAVAILABLE",
  "stampIds must be your saved stamps",
];

const INVALID_CURSOR_ERROR: ApiErrorDetails = [
  HttpStatus.BAD_REQUEST,
  "INVALID_REQUEST",
  "cursor: Invalid",
];

function toWearValues(request: WriteWearRequest) {
  return {
    wornOn: request.wornOn,
    occasions: request.occasions,
    moods: request.moods,
    weather: request.weather,
    temperatures: request.temperatures,
    timesOfDay: request.timesOfDay,
    note: request.note,
  };
}

@Injectable()
export class WearsService {
  constructor(private readonly database: DatabaseService) {}

  private async lockWear(
    tx: DatabaseTransaction,
    userId: SessionUser["id"],
    wearId: WearRow["id"],
  ) {
    const [wear] = await tx
      .select()
      .from(wears)
      .where(and(eq(wears.id, wearId), eq(wears.userId, userId)))
      .for("update");

    if (!wear) {
      throw new ApiException(...WEAR_NOT_FOUND_ERROR);
    }

    return wear;
  }

  private async insertStamps(tx: DatabaseTransaction, wearId: WearRow["id"], stampIds: string[]) {
    await tx
      .insert(wearStamps)
      .values(stampIds.map((stampId, position) => ({ wearId, stampId, position })));
  }

  private async toWears(tx: DatabaseTransaction, rows: WearRow[]): Promise<Wear[]> {
    if (rows.length === 0) {
      return [];
    }

    const stampRows = await tx
      .select()
      .from(wearStamps)
      .where(
        inArray(
          wearStamps.wearId,
          rows.map((row) => row.id),
        ),
      )
      .orderBy(asc(wearStamps.position));

    return rows.map((row) => ({
      id: row.id,
      wornOn: row.wornOn,
      stampIds: stampRows
        .filter((stampRow) => stampRow.wearId === row.id)
        .map((stampRow) => stampRow.stampId),
      occasions: row.occasions,
      moods: row.moods,
      weather: row.weather,
      temperatures: row.temperatures,
      timesOfDay: row.timesOfDay,
      note: row.note,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    }));
  }

  private async toWear(tx: DatabaseTransaction, row: WearRow | undefined) {
    const [wear] = row ? await this.toWears(tx, [row]) : [];

    if (!wear) {
      throw new Error("The wear wasn't returned");
    }

    return wear;
  }

  listWears(userId: SessionUser["id"], query: WearListQuery): Promise<WearPage> {
    const cursor = query.cursor === undefined ? undefined : decodeWearCursor(query.cursor);

    if (cursor === null) {
      throw new ApiException(...INVALID_CURSOR_ERROR);
    }

    return this.database.db.transaction(
      async (tx) => {
        const rows = await tx
          .select({ wear: wears, createdAtText: sql<string>`${wears.createdAt}::text` })
          .from(wears)
          .where(
            and(
              eq(wears.userId, userId),
              query.stampId === undefined
                ? undefined
                : exists(
                    tx
                      .select({ wearId: wearStamps.wearId })
                      .from(wearStamps)
                      .where(
                        and(eq(wearStamps.wearId, wears.id), eq(wearStamps.stampId, query.stampId)),
                      ),
                  ),
              cursor &&
                sql`(${wears.wornOn}, ${wears.createdAt}, ${wears.id}) < (${cursor.wornOn}::date, ${cursor.createdAt}::timestamptz, ${cursor.id}::uuid)`,
            ),
          )
          .orderBy(desc(wears.wornOn), desc(wears.createdAt), desc(wears.id))
          .limit(WEARS_PAGE_SIZE + 1);
        const pageRows = rows.slice(0, WEARS_PAGE_SIZE);
        const last = pageRows.at(-1);

        return {
          items: await this.toWears(
            tx,
            pageRows.map((row) => row.wear),
          ),
          nextCursor:
            rows.length > WEARS_PAGE_SIZE && last
              ? encodeWearCursor({
                  wornOn: last.wear.wornOn,
                  createdAt: last.createdAtText,
                  id: last.wear.id,
                })
              : null,
        };
      },
      { isolationLevel: "repeatable read", accessMode: "read only" },
    );
  }

  getWear(userId: SessionUser["id"], wearId: WearRow["id"]) {
    return this.database.db.transaction(
      async (tx) => {
        const [row] = await tx
          .select()
          .from(wears)
          .where(and(eq(wears.id, wearId), eq(wears.userId, userId)));

        if (!row) {
          throw new ApiException(...WEAR_NOT_FOUND_ERROR);
        }

        return this.toWear(tx, row);
      },
      { isolationLevel: "repeatable read", accessMode: "read only" },
    );
  }

  createWear(userId: SessionUser["id"], request: WriteWearRequest) {
    return this.database.db.transaction(async (tx) => {
      await lockSavedStamps(tx, userId, request.stampIds, STAMP_UNAVAILABLE_ERROR);

      const [row] = await tx
        .insert(wears)
        .values({ userId, ...toWearValues(request) })
        .returning();

      if (!row) {
        throw new Error("The new wear wasn't returned");
      }

      await this.insertStamps(tx, row.id, request.stampIds);

      return this.toWear(tx, row);
    });
  }

  updateWear(userId: SessionUser["id"], wearId: WearRow["id"], request: WriteWearRequest) {
    return this.database.db.transaction(async (tx) => {
      await this.lockWear(tx, userId, wearId);
      await lockSavedStamps(tx, userId, request.stampIds, STAMP_UNAVAILABLE_ERROR);
      await tx.delete(wearStamps).where(eq(wearStamps.wearId, wearId));

      const [row] = await tx
        .update(wears)
        .set(toWearValues(request))
        .where(eq(wears.id, wearId))
        .returning();

      await this.insertStamps(tx, wearId, request.stampIds);

      return this.toWear(tx, row);
    });
  }

  async deleteWear(userId: SessionUser["id"], wearId: WearRow["id"]) {
    await this.database.db.transaction(async (tx) => {
      await this.lockWear(tx, userId, wearId);
      await tx.delete(wears).where(eq(wears.id, wearId));
    });
  }

  async removeStampFromWears(tx: DatabaseTransaction, stampId: Stamp["id"]) {
    const rows = await tx
      .delete(wearStamps)
      .where(eq(wearStamps.stampId, stampId))
      .returning({ wearId: wearStamps.wearId });

    if (rows.length === 0) {
      return;
    }

    await tx.delete(wears).where(
      and(
        inArray(
          wears.id,
          rows.map((row) => row.wearId),
        ),
        notExists(
          tx
            .select({ wearId: wearStamps.wearId })
            .from(wearStamps)
            .where(eq(wearStamps.wearId, wears.id)),
        ),
      ),
    );
  }
}
