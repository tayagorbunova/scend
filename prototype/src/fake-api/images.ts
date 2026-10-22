import type { UploadedPhoto, UploadedStampPicture } from "@scend/contracts";
import { ApiError } from "@/lib/api/api-error";
import { saveImage } from "./database";
import { getImageUrl } from "./image-urls";

export function readUploadedFile(body: FormData | undefined) {
  const file = body?.get("file");

  if (!(file instanceof Blob)) {
    throw new ApiError(400, "INVALID_REQUEST");
  }

  return file;
}

async function measure(image: Blob) {
  try {
    const bitmap = await createImageBitmap(image);
    const size = { width: bitmap.width, height: bitmap.height };

    bitmap.close();

    return size;
  } catch {
    throw new ApiError(400, "UNREADABLE_IMAGE");
  }
}

export async function storePhoto(image: Blob): Promise<UploadedPhoto> {
  const { width, height } = await measure(image);
  const id = crypto.randomUUID();

  await saveImage(id, image);

  return { id, url: await getImageUrl(id), width, height, warning: null };
}

export async function storeStampPicture(image: Blob): Promise<UploadedStampPicture> {
  const id = crypto.randomUUID();

  await saveImage(id, image);

  return { id };
}
