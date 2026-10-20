import { MAX_FONT_SIZE, MAX_PHOTO_SCALE, MIN_TEXT_SCALE } from "@scend/contracts";
import type { PhotoSize } from "./fit-photo";

const MIN_ELEMENT_SIZE = 20;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function clampTextScale(fontSize: number, scale: number) {
  return clamp(scale, MIN_TEXT_SCALE, MAX_FONT_SIZE / fontSize);
}

export function clampPhotoScale(fittedSize: PhotoSize, scale: number) {
  const minScale = MIN_ELEMENT_SIZE / Math.min(fittedSize.width, fittedSize.height);

  return clamp(scale, minScale, MAX_PHOTO_SCALE);
}
