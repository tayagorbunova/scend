import type { Stamp, StampArtwork } from "@scend/contracts";
import type { EditorPhoto, EditorState } from "../types/editor-state";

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

export function getArtworkFields(state: EditorState): EditorArtwork {
  return {
    design: {
      backgroundColor: state.backgroundColor,
      noise: state.noise,
      border: state.border,
      photoPlacements: state.photos.map((photo) => photo.placement),
      texts: state.texts,
    },
    photoImageIds: state.photos.map((photo) => photo.id),
  };
}

export function getOpenedArtwork(stamp: Pick<Stamp, "design" | "photos">) {
  return getArtworkFields(createEditorState(stamp));
}
