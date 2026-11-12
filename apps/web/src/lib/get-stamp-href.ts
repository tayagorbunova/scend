import type { Stamp } from "@scend/contracts";
import { EDITOR_ROUTE, FRAGRANCE_ROUTE } from "@/lib/routes";

export function getStampHref(stamp: Pick<Stamp, "id" | "status">) {
  if (stamp.status === "draft") {
    return `${EDITOR_ROUTE}/${stamp.id}`;
  }

  return `${FRAGRANCE_ROUTE}/${stamp.id}`;
}
