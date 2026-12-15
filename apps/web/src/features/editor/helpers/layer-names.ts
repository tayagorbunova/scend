import type { EditorPhoto, StampText } from "../types/editor-state";

export function getPhotoName(photos: EditorPhoto[], photo: EditorPhoto) {
  return `Image ${photos.indexOf(photo) + 1}`;
}

export function getEmptyTextName(texts: StampText[], text: StampText) {
  return `Empty text ${texts.indexOf(text) + 1}`;
}

export function getTextName(texts: StampText[], text: StampText) {
  return text.text.replace(/\s+/g, " ").trim() || getEmptyTextName(texts, text);
}
