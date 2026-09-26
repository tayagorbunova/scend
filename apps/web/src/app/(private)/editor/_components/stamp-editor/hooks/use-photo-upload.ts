import { MAX_IMAGE_UPLOAD_BYTES, type UploadedPhoto } from "@scend/contracts";
import { uploadPhoto } from "@/lib/images-api";
import { ApiError } from "@/lib/send-api-request";
import { shrinkPhoto } from "../shrink-photo";
import { useStampEditorStore } from "../store";

const MAX_UPLOAD_MEGABYTES = MAX_IMAGE_UPLOAD_BYTES / (1024 * 1024);

const TOO_BIG_MESSAGE = `This photo is too big. Please choose one under ${MAX_UPLOAD_MEGABYTES} MB.`;
const SESSION_EXPIRED_MESSAGE = "Your session has expired. Please sign in again.";
const UPLOAD_FAILED_MESSAGE = "Could not upload your photo. Please try again.";

function getPhotoUploadErrorMessage(error: unknown) {
  if (error instanceof ApiError && error.status === 413) {
    return TOO_BIG_MESSAGE;
  }

  if (error instanceof ApiError && error.status === 415) {
    return error.message;
  }

  if (error instanceof ApiError && error.status === 401) {
    return SESSION_EXPIRED_MESSAGE;
  }

  return UPLOAD_FAILED_MESSAGE;
}

export function usePhotoUpload() {
  const startPhotoUpload = useStampEditorStore((state) => state.startPhotoUpload);
  const failPhotoUpload = useStampEditorStore((state) => state.failPhotoUpload);
  const placePhoto = useStampEditorStore((state) => state.placePhoto);

  async function uploadPhotoFile(file: File) {
    startPhotoUpload();

    const fileToUpload = await shrinkPhoto(file);

    if (fileToUpload.size > MAX_IMAGE_UPLOAD_BYTES) {
      failPhotoUpload(TOO_BIG_MESSAGE);
      return;
    }

    let photo: UploadedPhoto;

    try {
      photo = await uploadPhoto(fileToUpload);
    } catch (error) {
      failPhotoUpload(getPhotoUploadErrorMessage(error));
      return;
    }

    placePhoto(photo);
  }

  return uploadPhotoFile;
}
