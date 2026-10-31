import type { Fragrance, Stamp } from "@scend/contracts";
import { COLLECTION_ROUTE, FRAGRANCE_ROUTE } from "@/lib/routes";
import { createEditorState, getArtworkFields } from "./editor-state";

export type EditedStamp =
  { kind: "new"; fragrance: Fragrance } | { kind: "existing"; stamp: Stamp };

export function getFragrance(editedStamp: EditedStamp) {
  if (editedStamp.kind === "new") {
    return editedStamp.fragrance;
  }

  return editedStamp.stamp.fragrance;
}

export function getCloseHref(editedStamp: EditedStamp) {
  if (editedStamp.kind === "new") {
    return COLLECTION_ROUTE;
  }

  return `${FRAGRANCE_ROUTE}/${editedStamp.stamp.id}`;
}

export function getOpenedArtwork(stamp: Stamp) {
  return getArtworkFields(createEditorState(stamp));
}
