import type { Fragrance, Stamp } from "@scend/contracts";
import { createEditorState, getArtworkFields } from "./editor-state";

export type EditedStamp =
  { kind: "new"; fragrance: Fragrance } | { kind: "existing"; stamp: Stamp };

export function getFragrance(editedStamp: EditedStamp) {
  if (editedStamp.kind === "new") {
    return editedStamp.fragrance;
  }

  return editedStamp.stamp.fragrance;
}

export function getOpenedArtwork(stamp: Stamp) {
  return getArtworkFields(createEditorState(stamp));
}
