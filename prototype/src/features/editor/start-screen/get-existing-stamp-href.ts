import type { FragranceSearchResult } from "@scend/contracts";
import { EDITOR_ROUTE } from "@/lib/routes";

type ExistingStamp = NonNullable<FragranceSearchResult["stamp"]>;

export function getExistingStampHref(stamp: ExistingStamp) {
  return `${EDITOR_ROUTE}/${stamp.id}`;
}
