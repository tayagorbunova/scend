import type { ExistingStamp } from "@scend/contracts";
import { EDITOR_ROUTE, FRAGRANCE_ROUTE } from "@/lib/routes";

export function getExistingStampHref(stamp: ExistingStamp) {
  if (stamp.status === "draft") {
    return `${EDITOR_ROUTE}/${stamp.id}`;
  }

  return `${FRAGRANCE_ROUTE}/${stamp.id}`;
}
