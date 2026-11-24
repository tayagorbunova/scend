import { sql } from "drizzle-orm";
import type { SessionUser } from "../../auth/session-user.ts";
import type { DatabaseTransaction } from "../../database/database-types.ts";

export function lockCollectionOrder(tx: DatabaseTransaction, userId: SessionUser["id"]) {
  return tx.execute(
    sql`select pg_advisory_xact_lock(hashtextextended(${`collection_order:${userId}`}, 0))`,
  );
}
