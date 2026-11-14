import type { Stamp, StampArtwork } from "@scend/contracts";
import type { EditorPhoto, EditorState } from "../types/editor-state";

function toEditorPhoto({ design, photo }: Pick<Stamp, "design" | "photo">): EditorPhoto | null {
  if (!photo || !design.photoPlacement) {
    return null;
  }

  return {
    id: photo.id,
    url: photo.url,
    warning: null,
    naturalSize: null,
    placement: design.photoPlacement,
  };
}

export function createEditorState(stamp: Pick<Stamp, "design" | "photo">): EditorState {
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

export type EditorArtwork = Pick<StampArtwork, "design" | "photoImageId">;

export function getArtworkFields(state: EditorState): EditorArtwork {
  return {
    design: {
      backgroundColor: state.backgroundColor,
      noise: state.noise,
      border: state.border,
      photoPlacement: state.photo?.placement ?? null,
      texts: state.texts,
    },
    photoImageId: state.photo?.id ?? null,
  };
}

export function getOpenedArtwork(stamp: Stamp) {
  return getArtworkFields(createEditorState(stamp));
}
