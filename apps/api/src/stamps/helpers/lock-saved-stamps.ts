import { and, eq, inArray } from "drizzle-orm";
import type { SessionUser } from "../../auth/index.ts";
import type { DatabaseTransaction } from "../../database/index.ts";
import { ApiException } from "../../errors/index.ts";
import { stamps } from "../stamps.schema.ts";
import { lockCollectionOrder } from "./lock-collection-order.ts";

export async function lockSavedStamps(
  tx: DatabaseTransaction,
  userId: SessionUser["id"],
  stampIds: string[],
  unavailableError: ConstructorParameters<typeof ApiException>,
) {
  if (stampIds.length === 0) {
    return;
  }

  // A move renumbers all saved stamps under this lock; taking it first keeps the two from deadlocking.
  await lockCollectionOrder(tx, userId);

  const rows = await tx
    .select({ id: stamps.id })
    .from(stamps)
    .where(and(inArray(stamps.id, stampIds), eq(stamps.userId, userId), eq(stamps.status, "saved")))
    .for("share");

  if (rows.length !== stampIds.length) {
    throw new ApiException(...unavailableError);
  }
}
