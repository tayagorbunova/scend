import { Injectable, NotFoundException } from "@nestjs/common";
import type { CreateStampRequest, Stamp, UpdateStampRequest } from "@scend/contracts";
import { and, desc, eq } from "drizzle-orm";
import type { SessionUser } from "../auth/auth.types.ts";
import { DatabaseService } from "../db/database.service.ts";
import { stamps } from "../db/schema/index.ts";

type StampRow = typeof stamps.$inferSelect;

function toStamp(row: StampRow): Stamp {
  return {
    id: row.id,
    status: row.status,
    design: row.design,
    fragranceId: row.fragranceId,
    imageUrl: row.imageUrl,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

@Injectable()
export class StampsService {
  constructor(private readonly database: DatabaseService) {}

  async listStamps(userId: SessionUser["id"]): Promise<Stamp[]> {
    const rows = await this.database.db
      .select()
      .from(stamps)
      .where(eq(stamps.userId, userId))
      .orderBy(desc(stamps.updatedAt));

    return rows.map(toStamp);
  }

  async getStamp(userId: SessionUser["id"], id: Stamp["id"]): Promise<Stamp> {
    const [row] = await this.database.db
      .select()
      .from(stamps)
      .where(and(eq(stamps.id, id), eq(stamps.userId, userId)));

    if (!row) {
      throw new NotFoundException("Stamp not found");
    }

    return toStamp(row);
  }

  async createStamp(userId: SessionUser["id"], stamp: CreateStampRequest): Promise<Stamp> {
    const [row] = await this.database.db
      .insert(stamps)
      .values({ userId, status: stamp.status, design: stamp.design })
      .returning();

    return toStamp(row);
  }

  async updateStamp(
    userId: SessionUser["id"],
    id: Stamp["id"],
    changes: UpdateStampRequest,
  ): Promise<Stamp> {
    const [row] = await this.database.db
      .update(stamps)
      .set({ status: changes.status, design: changes.design })
      .where(and(eq(stamps.id, id), eq(stamps.userId, userId)))
      .returning();

    if (!row) {
      throw new NotFoundException("Stamp not found");
    }

    return toStamp(row);
  }

  async deleteStamp(userId: SessionUser["id"], id: Stamp["id"]): Promise<void> {
    const [row] = await this.database.db
      .delete(stamps)
      .where(and(eq(stamps.id, id), eq(stamps.userId, userId)))
      .returning({ id: stamps.id });

    if (!row) {
      throw new NotFoundException("Stamp not found");
    }
  }
}
