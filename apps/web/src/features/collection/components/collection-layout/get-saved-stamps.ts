import "server-only";

import type { StampList } from "@scend/contracts";
import { requestForSessionUser } from "@/features/auth";

export async function getSavedStamps() {
  const { items } = await requestForSessionUser<StampList>("/stamps");

  return items.filter((stamp) => stamp.status === "saved");
}
