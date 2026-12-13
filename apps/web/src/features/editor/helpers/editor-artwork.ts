import type { Stamp, StampArtwork } from "@scend/contracts";
import type { EditorPhoto, EditorState } from "../types/editor-state";
import { getLayerStack, getZIndex } from "./layer-stack";

function toEditorPhotos({ design, photos }: Pick<Stamp, "design" | "photos">): EditorPhoto[] {
  return photos.flatMap((photo, index) => {
    const placement = design.photoPlacements[index];

    return placement
      ? [{ id: photo.id, url: photo.url, warning: null, naturalSize: null, placement }]
      : [];
  });
}

export function createEditorState(stamp: Pick<Stamp, "design" | "photos">): EditorState {
  const photos = toEditorPhotos(stamp);
  const [firstPhoto] = photos;

  return {
    backgroundColor: stamp.design.backgroundColor,
    noise: stamp.design.noise,
    border: stamp.design.border,
    texts: stamp.design.texts,
    photos,
    interaction: firstPhoto ? { kind: "photo", id: firstPhoto.id } : { kind: "none" },
  };
}

export type EditorArtwork = Pick<StampArtwork, "design" | "photoImageIds">;

function getStackPosition(state: EditorState) {
  const zIndexes = getLayerStack(state).map(getZIndex);

  return (zIndex: number) => zIndexes.indexOf(zIndex);
}

export function getArtworkFields(state: EditorState): EditorArtwork {
  const toStackPosition = getStackPosition(state);

  return {
    design: {
      backgroundColor: state.backgroundColor,
      noise: state.noise,
      border: state.border && { ...state.border, zIndex: toStackPosition(state.border.zIndex) },
      photoPlacements: state.photos.map((photo) => ({
        ...photo.placement,
        zIndex: toStackPosition(photo.placement.zIndex),
      })),
      texts: state.texts.map((text) => ({ ...text, zIndex: toStackPosition(text.zIndex) })),
    },
    photoImageIds: state.photos.map((photo) => photo.id),
  };
}

export function getOpenedArtwork(stamp: Pick<Stamp, "design" | "photos">) {
  return getArtworkFields(createEditorState(stamp));
}
