import { DAILY_CUTOUT_LIMIT, MAX_IMAGE_UPLOAD_BYTES, type PhotoWarning } from "@scend/contracts";
import { getApiErrorMessage } from "@/lib/api/get-api-error-message";
import { PhotoTooBigError } from "./upload-photo";

const MAX_UPLOAD_MEGABYTES = MAX_IMAGE_UPLOAD_BYTES / (1024 * 1024);
const TOO_BIG_MESSAGE = `This photo is too big. Please choose one under ${MAX_UPLOAD_MEGABYTES} MB.`;
const CANNOT_CUT_OUT_MESSAGE = "This photo can't be cut out. Please try another one.";

const UPLOAD_ERROR_MESSAGES = {
  UNREADABLE_IMAGE: CANNOT_CUT_OUT_MESSAGE,
  TOO_MANY_PIXELS: CANNOT_CUT_OUT_MESSAGE,
  CANNOT_CUT_OUT: CANNOT_CUT_OUT_MESSAGE,
  HEIC_NOT_SUPPORTED: "HEIC photos aren't supported yet, please use JPEG or PNG",
  UNSUPPORTED_IMAGE_TYPE: "Only JPEG, PNG and WebP photos are supported",
  TOO_LARGE: TOO_BIG_MESSAGE,
  DAILY_LIMIT_REACHED: `You've reached today's limit of ${DAILY_CUTOUT_LIMIT} photos. Please try again tomorrow.`,
  BACKGROUND_REMOVAL_UNAVAILABLE:
    "Removing the background isn't working right now. Please try again in a moment.",
  BACKGROUND_REMOVAL_TOO_SLOW: "Removing the background took too long. Please try again.",
  STORAGE_FULL:
    "The prototype's browser storage is full. Use Reset demo data in the Proto panel, then try again.",
};

export const PHOTO_WARNING_MESSAGES: Record<PhotoWarning, string> = {
  uncertain: "This cutout may be off. Try another photo if it doesn't look right.",
  nearly_empty: "Almost nothing was kept. Try another photo.",
  barely_changed: "The background may not have been removed. Try another photo.",
};

export function getPhotoUploadErrorMessage(error: Error) {
  if (error instanceof PhotoTooBigError) {
    return TOO_BIG_MESSAGE;
  }

  return getApiErrorMessage(
    error,
    UPLOAD_ERROR_MESSAGES,
    "Could not upload your photo. Please try again.",
  );
}
