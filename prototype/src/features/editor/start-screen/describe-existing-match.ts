import type { FragranceSearchResult } from "@scend/contracts";

export function describeExistingMatch({ fragrance }: FragranceSearchResult) {
  let message = "This fragrance is already in the catalog, so we've selected it.";

  if (fragrance.isPrivate) {
    message = "You already added this fragrance, so we've selected it.";
  }

  return message;
}
