import type { Stamp, StampArtwork } from "@scend/contracts";
import type { EditorPhoto, EditorState } from "../types/editor-state";

function toEditorPhoto({ design, photos }: Pick<Stamp, "design" | "photos">): EditorPhoto | null {
  const [photo] = photos;
  const [placement] = design.photoPlacements;

  if (!photo || !placement) {
    return null;
  }

  return { id: photo.id, url: photo.url, warning: null, naturalSize: null, placement };
}

export function createEditorState(stamp: Pick<Stamp, "design" | "photos">): EditorState {
  const photo = toEditorPhoto(stamp);

  return {
    backgroundColor: stamp.design.backgroundColor,
    noise: stamp.design.noise,
    border: stamp.design.border,
    texts: stamp.design.texts,
    photo,
    interaction: photo ? { kind: "photo" } : { kind: "none" },
  };
}

export type EditorArtwork = Pick<StampArtwork, "design" | "photoImageIds">;

export function getArtworkFields(state: EditorState): EditorArtwork {
  return {
    design: {
      backgroundColor: state.backgroundColor,
      noise: state.noise,
      border: state.border,
      photoPlacements: state.photo ? [state.photo.placement] : [],
      texts: state.texts,
    },
    photoImageIds: state.photo ? [state.photo.id] : [],
  };
}

export function getOpenedArtwork(stamp: Stamp) {
  return getArtworkFields(createEditorState(stamp));
}
