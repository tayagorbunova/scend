import type { MoveStampRequest, Stamp, StampList } from "@scend/contracts";
import { requestFromBrowser } from "@/lib/api/request-from-browser";

export function getStamp(id: Stamp["id"], signal: AbortSignal) {
  return requestFromBrowser<Stamp>(`/stamps/${encodeURIComponent(id)}`, { signal });
}

export async function listSavedStamps(signal: AbortSignal) {
  const { items } = await requestFromBrowser<StampList>("/stamps?status=saved", { signal });

  return items;
}

export function moveStamp(id: Stamp["id"], request: MoveStampRequest) {
  return requestFromBrowser<undefined>(`/stamps/${encodeURIComponent(id)}/position`, {
    method: "PUT",
    json: request,
  });
}

export function deleteStamp(id: Stamp["id"]) {
  return requestFromBrowser<undefined>(`/stamps/${encodeURIComponent(id)}`, { method: "DELETE" });
}
