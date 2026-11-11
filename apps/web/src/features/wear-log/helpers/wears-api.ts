import type { Wear, WearPage, WriteWearRequest } from "@scend/contracts";
import type { ApiPath } from "@/lib/api/request";
import { requestFromBrowser } from "@/lib/api/request-from-browser";

function wearPath(id: Wear["id"]): ApiPath {
  return `/wears/${encodeURIComponent(id)}`;
}

export function listWears(cursor: WearPage["nextCursor"], signal: AbortSignal) {
  const query = cursor === null ? "" : `?cursor=${encodeURIComponent(cursor)}`;

  return requestFromBrowser<WearPage>(`/wears${query}`, { signal });
}

export function getWear(id: Wear["id"], signal: AbortSignal) {
  return requestFromBrowser<Wear>(wearPath(id), { signal });
}

export function postWear(request: WriteWearRequest) {
  return requestFromBrowser<Wear>("/wears", { method: "POST", json: request });
}

export function putWear(id: Wear["id"], request: WriteWearRequest) {
  return requestFromBrowser<Wear>(wearPath(id), { method: "PUT", json: request });
}

export function deleteWear(id: Wear["id"]) {
  return requestFromBrowser<void>(wearPath(id), { method: "DELETE" });
}
