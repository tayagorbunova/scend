import { MAX_FONT_SIZE, MAX_PHOTO_SCALE, MIN_TEXT_SCALE } from "@scend/contracts";
import type { PhotoSize } from "../types/photo-size";

const MIN_ELEMENT_SIZE = 20;

export type ScaleLimits = {
  min: number;
  max: number;
};

export function getTextScaleLimits(fontSize: number): ScaleLimits {
  return { min: MIN_TEXT_SCALE, max: MAX_FONT_SIZE / fontSize };
}

export function getPhotoScaleLimits(fittedSize: PhotoSize): ScaleLimits {
  return {
    min: MIN_ELEMENT_SIZE / Math.min(fittedSize.width, fittedSize.height),
    max: MAX_PHOTO_SCALE,
  };
}

export function clampScale(scale: number, limits: ScaleLimits) {
  return Math.min(Math.max(scale, limits.min), limits.max);
}

export function isWithinScaleLimits(scale: number, limits: ScaleLimits) {
  return scale >= limits.min && scale <= limits.max;
}
