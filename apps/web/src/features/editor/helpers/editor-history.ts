import type { EditorDesign, EditorPhoto } from "../types/editor-state";
import { getArtworkFields } from "./editor-artwork";
import { isSameArtwork } from "./is-same-artwork";

export function getDesign(state: EditorDesign): EditorDesign {
  return {
    backgroundColor: state.backgroundColor,
    noise: state.noise,
    edge: state.edge,
    frame: state.frame,
    texts: state.texts,
    photos: state.photos,
  };
}

export function looksTheSame(first: EditorDesign, second: EditorDesign) {
  return isSameArtwork(getArtworkFields(first), getArtworkFields(second));
}

function keepMeasuredSize(photo: EditorPhoto, current: EditorDesign): EditorPhoto {
  const measured = current.photos.find((candidate) => candidate.id === photo.id)?.naturalSize;

  if (photo.naturalSize || !measured) {
    return photo;
  }

  return { ...photo, naturalSize: measured };
}

export function keepMeasuredSizes(design: EditorDesign, current: EditorDesign): EditorDesign {
  return { ...design, photos: design.photos.map((photo) => keepMeasuredSize(photo, current)) };
}
