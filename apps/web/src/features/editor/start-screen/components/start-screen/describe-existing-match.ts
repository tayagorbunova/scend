import type { FragranceSearchResult, StampStatus } from "@scend/contracts";

const STAMP_SENTENCES: Record<StampStatus, string> = {
  saved: "It's already in your collection.",
  draft: "You have a draft for it.",
};

export function describeExistingMatch({ fragrance, stamp }: FragranceSearchResult) {
  let message = "This fragrance is already in the catalog, so we've selected it.";

  if (fragrance.isPrivate) {
    message = "You already added this fragrance, so we've selected it.";
  }

  if (stamp) {
    return `${message} ${STAMP_SENTENCES[stamp.status]}`;
  }

  return message;
}
