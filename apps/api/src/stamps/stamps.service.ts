import { Injectable, NotFoundException } from "@nestjs/common";
import type { Stamp } from "@scend/contracts";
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
}
