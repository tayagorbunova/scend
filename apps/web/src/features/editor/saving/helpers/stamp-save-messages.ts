import { getApiErrorMessage } from "@/lib/api/get-api-error-message";
import { PictureExportError } from "./export-stamp-picture";

const SAVE_ERROR_MESSAGES = {
  STAMP_NOT_FOUND: "This stamp no longer exists. It may have been deleted in another tab.",
  PHOTO_UNAVAILABLE:
    "Your photo is no longer available. It may have been removed in another tab. Remove the photo or add it again, then save.",
  FRAGRANCE_ALREADY_STAMPED:
    "You already have a stamp for this fragrance. Open it from your collection to change it.",
};

export function getStampSaveErrorMessage(error: Error) {
  if (error instanceof PictureExportError) {
    return error.message;
  }

  return getApiErrorMessage(
    error,
    SAVE_ERROR_MESSAGES,
    "Could not save your stamp. Please try again.",
  );
}
