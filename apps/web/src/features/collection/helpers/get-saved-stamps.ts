import "server-only";

import type { StampList } from "@scend/contracts";
import { cache } from "react";
import { requestForSessionUser } from "@/features/auth/server";

export const getSavedStamps = cache(async () => {
  const { items } = await requestForSessionUser<StampList>("/stamps?status=saved");

  return items;
});
