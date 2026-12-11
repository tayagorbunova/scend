import { STAMP_EXPORT_SCALE, STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import type Konva from "konva";
import type { LoadStatus } from "../../helpers/load-status";

const PICTURE_TYPE = "image/webp";
const PICTURE_QUALITY = 0.9;

const STILL_LOADING_MESSAGE = "Your stamp is still loading. Please try again in a moment.";
const EDITOR_LOADING_MESSAGE = "The editor is still loading. Please try again in a moment.";
const FONT_FAILED_MESSAGE =
  "The stamp font couldn't be loaded. Please reload the page and try again.";
const PHOTO_FAILED_MESSAGE = "Your photo couldn't be loaded. Remove it or add it again, then save.";
const EXPORT_FAILED_MESSAGE = "Could not create the stamp picture. Please try again.";

export type StampReadiness = {
  font: LoadStatus;
  photos: LoadStatus[];
};

export class PictureExportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PictureExportError";
  }
}

export function assertCanvasMounted<T>(handle: T | null): T {
  if (!handle) {
    throw new PictureExportError(EDITOR_LOADING_MESSAGE);
  }

  return handle;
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

export function exportStampPicture(stamp: Konva.Group | null, readiness: StampReadiness) {
  if (readiness.font === "error") {
    throw new PictureExportError(FONT_FAILED_MESSAGE);
  }

  if (readiness.photos.includes("error")) {
    throw new PictureExportError(PHOTO_FAILED_MESSAGE);
  }

  if (!stamp || readiness.font === "loading" || readiness.photos.includes("loading")) {
    throw new PictureExportError(STILL_LOADING_MESSAGE);
  }

  const picture = drawUnscaledStamp(stamp);

  return new Promise<Blob>((resolve, reject) => {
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
