import { getApiErrorMessage } from "@/lib/api/get-api-error-message";
import { PictureExportError } from "./export-stamp-picture";
import type { StampWrite } from "./use-stamp-write";

const SAVE_ERROR_MESSAGES = {
  STAMP_NOT_FOUND: "This stamp no longer exists. It may have been deleted in another tab.",
  PHOTO_UNAVAILABLE:
    "Your photo is no longer available. It may have been removed in another tab. Remove the photo or add it again, then save.",
  FRAGRANCE_ALREADY_STAMPED:
    "You already have a stamp for this fragrance. Open it from your collection to change it.",
  STORAGE_FULL:
    "The prototype's browser storage is full. Use Reset demo data in the Proto panel, then try again.",
};

export function getStampWriteErrorMessage(error: Error, write: StampWrite) {
  if (write.kind === "delete") {
    return "Could not delete this stamp. Please try again.";
  }

  if (error instanceof PictureExportError) {
    return error.message;
  }

  return getApiErrorMessage(
    error,
    SAVE_ERROR_MESSAGES,
    "Could not save your stamp. Please try again.",
  );
}
