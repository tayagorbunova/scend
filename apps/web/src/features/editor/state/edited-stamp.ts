import type { Perfume, Stamp } from "@scend/contracts";
import { createEditorState, getArtworkFields } from "./editor-state";

export type EditedStamp = { kind: "new"; perfume: Perfume } | { kind: "existing"; stamp: Stamp };

export function getPerfume(editedStamp: EditedStamp) {
  if (editedStamp.kind === "new") {
    return editedStamp.perfume;
  }

  return editedStamp.stamp.perfume;
}

export function getOpenedArtwork(stamp: Stamp) {
  return getArtworkFields(createEditorState(stamp));
}
