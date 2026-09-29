import type Konva from "konva";
import { STAMP_EXPORT_SCALE, STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import type { StampReadiness } from "./types";

const PICTURE_TYPE = "image/webp";
const PICTURE_QUALITY = 0.9;

const STILL_LOADING_MESSAGE = "Your stamp is still loading. Please try again in a moment.";
const FONT_FAILED_MESSAGE =
  "The stamp font couldn't be loaded. Please reload the page and try again.";
const PHOTO_FAILED_MESSAGE = "Your photo couldn't be loaded. Remove it or add it again, then save.";
const EXPORT_FAILED_MESSAGE = "Could not create the stamp picture. Please try again.";

export class PictureExportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PictureExportError";
  }
}

function drawUnscaledStamp(stamp: Konva.Group) {
  const stage = stamp.getStage();
  const displayScale = stage?.scaleX() ?? 1;

  stage?.scale({ x: 1, y: 1 });

  try {
    return stamp.toCanvas({
      x: 0,
      y: 0,
      width: STAMP_WIDTH,
      height: STAMP_HEIGHT,
      pixelRatio: STAMP_EXPORT_SCALE,
    });
  } catch {
    throw new PictureExportError(EXPORT_FAILED_MESSAGE);
  } finally {
    stage?.scale({ x: displayScale, y: displayScale });
  }
}

export async function exportStampPicture(
  stamp: Konva.Group | null,
  { fontStatus, photoStatus }: StampReadiness,
): Promise<Blob> {
  if (fontStatus === "error") {
    throw new PictureExportError(FONT_FAILED_MESSAGE);
  }

  if (photoStatus === "error") {
    throw new PictureExportError(PHOTO_FAILED_MESSAGE);
  }

  if (!stamp || fontStatus === "loading" || photoStatus === "loading") {
    throw new PictureExportError(STILL_LOADING_MESSAGE);
  }

  const picture = drawUnscaledStamp(stamp);

  return new Promise((resolve, reject) => {
    picture.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new PictureExportError(EXPORT_FAILED_MESSAGE));
        }
      },
      PICTURE_TYPE,
      PICTURE_QUALITY,
    );
  });
}
