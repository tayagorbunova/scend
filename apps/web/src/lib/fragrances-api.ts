import type { AddPrivateFragranceRequest, Fragrance, FragranceList } from "@scend/contracts";
import { getFromApi, sendApiRequest } from "./send-api-request";

export async function searchFragrances(query: string, signal: AbortSignal): Promise<Fragrance[]> {
  const response = await getFromApi(`/fragrances?${new URLSearchParams({ query })}`, signal);
  const { items } = (await response.json()) as FragranceList;

  return items;
}

export async function addPrivateFragrance(
  fragrance: AddPrivateFragranceRequest,
): Promise<Fragrance> {
  const response = await sendApiRequest("POST", "/fragrances", fragrance);

  return (await response.json()) as Fragrance;
}
