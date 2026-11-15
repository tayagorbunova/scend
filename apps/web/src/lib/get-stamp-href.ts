import type { Stamp } from "@scend/contracts";
import { EDITOR_ROUTE, fragrancePath } from "@/lib/routes";

export function getStampHref(stamp: Pick<Stamp, "id" | "status">) {
  if (stamp.status === "draft") {
    return `${EDITOR_ROUTE}/${stamp.id}`;
  }

  return fragrancePath(stamp.id);
}
