import { MAX_PHOTO_SIZE } from "@scend/contracts";

const LOSSLESS_PHOTO_TYPES = ["image/png", "image/webp"];
const LOSSLESS_TYPE = "image/png";
const LOSSY_TYPE = "image/jpeg";
const LOSSY_QUALITY = 0.9;

function getShrunkType(photo: File) {
  if (LOSSLESS_PHOTO_TYPES.includes(photo.type)) {
    return LOSSLESS_TYPE;
  }

  return LOSSY_TYPE;
}

async function resizeToFit(photo: File) {
  const original = await createImageBitmap(photo);
  const scale = MAX_PHOTO_SIZE / Math.max(original.width, original.height);

  if (scale >= 1) {
    original.close();
    return null;
  }

  const resized = await createImageBitmap(original, {
    resizeWidth: Math.round(original.width * scale),
    resizeHeight: Math.round(original.height * scale),
    resizeQuality: "high",
  });

  original.close();

  return resized;
}

async function encodeBitmap(bitmap: ImageBitmap, type: string) {
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;

  const context = canvas.getContext("2d");

  if (!context) {
    return null;
  }

  context.drawImage(bitmap, 0, 0);

  return new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, type, LOSSY_QUALITY);
  });
}

export async function shrinkPhoto(photo: File): Promise<File> {
  try {
    const resized = await resizeToFit(photo);

    if (!resized) {
      return photo;
    }

    const shrunk = await encodeBitmap(resized, getShrunkType(photo));
    resized.close();

    if (!shrunk || shrunk.size >= photo.size) {
      return photo;
    }

    return new File([shrunk], photo.name, { type: shrunk.type });
  } catch {
    return photo;
  }
}
