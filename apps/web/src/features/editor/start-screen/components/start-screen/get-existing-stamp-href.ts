import type { FragranceSearchResult } from "@scend/contracts";
import { EDITOR_ROUTE, FRAGRANCE_ROUTE } from "@/lib/routes";

type ExistingStamp = NonNullable<FragranceSearchResult["stamp"]>;

export function getExistingStampHref(stamp: ExistingStamp) {
  if (stamp.status === "draft") {
    return `${EDITOR_ROUTE}/${stamp.id}`;
  }

  return `${FRAGRANCE_ROUTE}/${stamp.id}`;
}
