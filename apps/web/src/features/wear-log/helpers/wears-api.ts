import type { WearPage } from "@scend/contracts";
import { requestFromBrowser } from "@/lib/api/request-from-browser";

export function listWears(cursor: WearPage["nextCursor"], signal: AbortSignal) {
  const query = cursor === null ? "" : `?cursor=${encodeURIComponent(cursor)}`;

  return requestFromBrowser<WearPage>(`/wears${query}`, { signal });
}
