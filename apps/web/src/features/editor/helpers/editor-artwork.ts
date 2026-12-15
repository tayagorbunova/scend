import type { Stamp, StampArtwork } from "@scend/contracts";
import type { EditorDesign, EditorPhoto, EditorState } from "../types/editor-state";
import { getStampEdge, toEdgeChoice } from "./edge-choice";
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
    edge: toEdgeChoice(stamp.design.edge),
    frame: stamp.design.frame,
    texts: stamp.design.texts,
    photos,
    interaction: firstPhoto ? { kind: "photo", id: firstPhoto.id } : { kind: "none" },
  };
}

export type EditorArtwork = Pick<StampArtwork, "design" | "photoImageIds">;

function getStackPosition(state: EditorDesign) {
  const zIndexes = getLayerStack(state).map(getZIndex);

  return (zIndex: number) => zIndexes.indexOf(zIndex);
}

export function getArtworkFields(state: EditorDesign): EditorArtwork {
  const toStackPosition = getStackPosition(state);

  return {
    design: {
      backgroundColor: state.backgroundColor,
      noise: state.noise,
      edge: getStampEdge(state.edge),
      frame: state.frame && { ...state.frame, zIndex: toStackPosition(state.frame.zIndex) },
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
