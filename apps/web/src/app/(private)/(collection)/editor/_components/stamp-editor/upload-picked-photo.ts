import { DAILY_CUTOUT_LIMIT, MAX_IMAGE_UPLOAD_BYTES, type UploadedPhoto } from "@scend/contracts";
import { uploadPhoto } from "@/lib/images-api";
import { ApiError } from "@/lib/send-api-request";
import { shrinkPhoto } from "./shrink-photo";

export type PhotoUploadResult =
  { status: "uploaded"; photo: UploadedPhoto } | { status: "failed"; message: string };

const MAX_UPLOAD_MEGABYTES = MAX_IMAGE_UPLOAD_BYTES / (1024 * 1024);
const UNSUPPORTED_MEDIA_TYPE_STATUS = 415;

const TOO_BIG_MESSAGE = `This photo is too big. Please choose one under ${MAX_UPLOAD_MEGABYTES} MB.`;
const SESSION_EXPIRED_MESSAGE = "Your session has expired. Please sign in again.";
const UPLOAD_FAILED_MESSAGE = "Could not upload your photo. Please try again.";
const CANNOT_CUT_OUT_MESSAGE = "This photo can't be cut out. Please try another one.";
const DAILY_LIMIT_MESSAGE = `You've reached today's limit of ${DAILY_CUTOUT_LIMIT} photos. Please try again tomorrow.`;
const REMOVAL_UNAVAILABLE_MESSAGE =
  "Removing the background isn't working right now. Please try again in a moment.";
const REMOVAL_TOO_SLOW_MESSAGE = "Removing the background took too long. Please try again.";

const ERROR_MESSAGES_BY_STATUS: Partial<Record<ApiError["status"], string>> = {
  400: CANNOT_CUT_OUT_MESSAGE,
  401: SESSION_EXPIRED_MESSAGE,
  413: TOO_BIG_MESSAGE,
  429: DAILY_LIMIT_MESSAGE,
  502: REMOVAL_UNAVAILABLE_MESSAGE,
  504: REMOVAL_TOO_SLOW_MESSAGE,
};

function getPhotoUploadErrorMessage(error: unknown) {
  if (!(error instanceof ApiError)) {
    return UPLOAD_FAILED_MESSAGE;
  }

  if (error.status === UNSUPPORTED_MEDIA_TYPE_STATUS) {
    return error.message;
  }

  return ERROR_MESSAGES_BY_STATUS[error.status] ?? UPLOAD_FAILED_MESSAGE;
}

export async function uploadPickedPhoto(file: File): Promise<PhotoUploadResult> {
  const fileToUpload = await shrinkPhoto(file);

  if (fileToUpload.size > MAX_IMAGE_UPLOAD_BYTES) {
    return { status: "failed", message: TOO_BIG_MESSAGE };
  }

  try {
    return { status: "uploaded", photo: await uploadPhoto(fileToUpload) };
  } catch (error) {
    return { status: "failed", message: getPhotoUploadErrorMessage(error) };
  }
}
