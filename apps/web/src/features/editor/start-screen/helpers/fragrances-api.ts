import type {
  AddFragranceRequest,
  AddFragranceResult,
  FragranceSearchResultList,
} from "@scend/contracts";
import { requestFromBrowser } from "@/lib/api/request-from-browser";

export async function searchFragrances(query: string, signal: AbortSignal) {
  const params = new URLSearchParams({ query });
  const list = await requestFromBrowser<FragranceSearchResultList>(
    `/stamps/fragrance-search?${params}`,
    { signal },
  );

  return list.items;
}

export function addFragrance(request: AddFragranceRequest) {
  return requestFromBrowser<AddFragranceResult>("/stamps/fragrances", {
    method: "POST",
    json: request,
  });
}
