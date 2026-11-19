import { sql } from "drizzle-orm";
import type { SessionUser } from "../../auth/index.ts";
import type { DatabaseTransaction } from "../../database/index.ts";

export function lockCollectionOrder(tx: DatabaseTransaction, userId: SessionUser["id"]) {
  return tx.execute(
    sql`select pg_advisory_xact_lock(hashtextextended(${`collection_order:${userId}`}, 0))`,
  );
}
