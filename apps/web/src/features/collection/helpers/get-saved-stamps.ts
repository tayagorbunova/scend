import "server-only";

import type { StampList } from "@scend/contracts";
import { cache } from "react";
import { requestForSessionUser } from "@/features/auth";

export const getSavedStamps = cache(async () => {
  const { items } = await requestForSessionUser<StampList>("/stamps");

  return items.filter((stamp) => stamp.status === "saved");
});
