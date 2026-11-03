import { getApiErrorMessage } from "@/lib/api/get-api-error-message";
import { DiaryPhotoTooBigError } from "../../helpers/diary-api";
import type { DiaryWrite } from "./use-diary-write";

const PHOTO_TOO_BIG_MESSAGE = "This photo is too large. Please use a smaller one.";

const PHOTO_UPLOAD_MESSAGES = {
  HEIC_NOT_SUPPORTED: "HEIC photos aren't supported yet. Please use JPEG or PNG.",
  UNSUPPORTED_IMAGE_TYPE: "Only JPEG, PNG and WebP photos are supported.",
  UNREADABLE_IMAGE: "This file isn't a photo that can be read.",
  TOO_MANY_PIXELS: PHOTO_TOO_BIG_MESSAGE,
  TOO_LARGE: PHOTO_TOO_BIG_MESSAGE,
};

const PHOTO_UPLOAD_FALLBACK = "A photo didn't upload. Try again or remove it.";

const WRITE_MESSAGES = {
  STAMP_NOT_FOUND: "This stamp no longer exists. It may have been deleted in another tab.",
  DIARY_ENTRY_NOT_FOUND: "This entry no longer exists. It may have been deleted in another tab.",
  DIARY_PHOTO_UNAVAILABLE: "A photo is no longer available. Remove it and try again.",
  DIARY_PHOTO_IN_USE: "A photo is already in another entry. Remove it and try again.",
};

const WRITE_FALLBACKS: Record<DiaryWrite["kind"], string> = {
  post: "Couldn't post your entry. Please try again.",
  save: "Couldn't save your changes. Please try again.",
  delete: "Couldn't delete this entry. Please try again.",
};

export function getPhotoUploadMessage(error: unknown) {
  if (error instanceof DiaryPhotoTooBigError) {
    return PHOTO_TOO_BIG_MESSAGE;
  }

  if (!(error instanceof Error)) {
    return PHOTO_UPLOAD_FALLBACK;
  }

  return getApiErrorMessage(error, PHOTO_UPLOAD_MESSAGES, PHOTO_UPLOAD_FALLBACK);
}

export function getDiaryWriteMessage(error: Error, write: DiaryWrite) {
  return getApiErrorMessage(error, WRITE_MESSAGES, WRITE_FALLBACKS[write.kind]);
}
