import type { AddFragranceRequest, Fragrance, FragranceList } from "@scend/contracts";
import { requestFromBrowser } from "@/lib/api/request-from-browser";

export async function searchFragrances(query: string, signal: AbortSignal) {
  const params = new URLSearchParams({ query });
  const list = await requestFromBrowser<FragranceList>(`/fragrances?${params}`, { signal });

  return list.items;
}

export function addFragrance(request: AddFragranceRequest) {
  return requestFromBrowser<Fragrance>("/fragrances", { method: "POST", json: request });
}
