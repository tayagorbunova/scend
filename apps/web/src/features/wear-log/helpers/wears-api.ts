import type { Stamp, Wear, WearPage, WriteWearRequest } from "@scend/contracts";
import type { ApiPath } from "@/lib/api/request";
import { requestFromBrowser } from "@/lib/api/request-from-browser";

function wearPath(id: Wear["id"]): ApiPath {
  return `/wears/${encodeURIComponent(id)}`;
}

type ListWearsQuery = {
  cursor: WearPage["nextCursor"];
  stampId: Stamp["id"] | null;
};

export function listWears({ cursor, stampId }: ListWearsQuery, signal: AbortSignal) {
  const params = new URLSearchParams();

  if (cursor !== null) {
    params.set("cursor", cursor);
  }

  if (stampId !== null) {
    params.set("stampId", stampId);
  }

  const query = params.size === 0 ? "" : `?${params}`;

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
