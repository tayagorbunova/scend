import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import type { PhotoSize } from "../types/photo-size";

const PHOTO_FIT_SHARE = 0.7;

export function getFittedPhotoSize(naturalSize: PhotoSize): PhotoSize {
  const scale = Math.min(
    (STAMP_WIDTH * PHOTO_FIT_SHARE) / naturalSize.width,
    (STAMP_HEIGHT * PHOTO_FIT_SHARE) / naturalSize.height,
  );

  return { width: naturalSize.width * scale, height: naturalSize.height * scale };
}
