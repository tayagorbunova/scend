import type { AddPerfumeRequest, Perfume, PerfumeList } from "@scend/contracts";
import { requestFromBrowser } from "@/lib/api/request-from-browser";

export async function searchPerfumes(query: string, signal: AbortSignal) {
  const params = new URLSearchParams({ query });
  const list = await requestFromBrowser<PerfumeList>(`/perfumes?${params}`, { signal });

  return list.items;
}

export function addPerfume(request: AddPerfumeRequest) {
  return requestFromBrowser<Perfume>("/perfumes", { method: "POST", json: request });
}
