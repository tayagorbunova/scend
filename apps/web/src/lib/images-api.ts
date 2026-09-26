import type { UploadedPhoto, UploadedStampPicture } from "@scend/contracts";
import { sendApiRequest } from "./send-api-request";

function createFileForm(file: Blob, fileName: string) {
  const form = new FormData();
  form.append("file", file, fileName);

  return form;
}

export async function uploadPhoto(photo: File): Promise<UploadedPhoto> {
  const response = await sendApiRequest(
    "POST",
    "/images/photos",
    createFileForm(photo, photo.name),
  );

  return (await response.json()) as UploadedPhoto;
}

export async function uploadStampPicture(picture: Blob): Promise<UploadedStampPicture> {
  const response = await sendApiRequest(
    "POST",
    "/images/stamp-pictures",
    createFileForm(picture, "stamp-picture"),
  );

  return (await response.json()) as UploadedStampPicture;
}
