import {
  MAX_IMAGE_UPLOAD_BYTES,
  type UploadedPhoto,
  type UploadPhotoRequest,
} from "@scend/contracts";
import { requestFromBrowser } from "@/lib/api/request-from-browser";
import { shrinkPhoto } from "@/lib/photos/shrink-photo";

export class PhotoTooBigError extends Error {
  constructor() {
    super("The photo is still too big after shrinking.");
    this.name = "PhotoTooBigError";
  }
}

export async function uploadPhoto({ file, removeBackground }: UploadPhotoRequest & { file: File }) {
  const photo = await shrinkPhoto(file);

  if (photo.size > MAX_IMAGE_UPLOAD_BYTES) {
    throw new PhotoTooBigError();
  }

  const form = new FormData();
  form.append("file", photo, photo.name);
  form.append("removeBackground", String(removeBackground));

  return requestFromBrowser<UploadedPhoto>("/images/photos", { method: "POST", body: form });
}
