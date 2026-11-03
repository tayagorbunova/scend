import { getShrinkSize, getShrunkType, isWorthUploading, JPEG_QUALITY } from "./shrink-plan";

async function resizeToFit(photo: File) {
  const original = await createImageBitmap(photo);
  const size = getShrinkSize(original);

  if (!size) {
    original.close();

    return null;
  }

  const resized = await createImageBitmap(original, {
    resizeWidth: size.width,
    resizeHeight: size.height,
    resizeQuality: "high",
  });

  original.close();

  return resized;
}

function encodeBitmap(bitmap: ImageBitmap, type: string) {
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0);

  return new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, type, JPEG_QUALITY);
  });
}

export async function shrinkPhoto(photo: File) {
  try {
    const resized = await resizeToFit(photo);

    if (!resized) {
      return photo;
    }

    const shrunk = await encodeBitmap(resized, getShrunkType(photo.type));
    resized.close();

    if (!shrunk || !isWorthUploading(photo.size, shrunk.size)) {
      return photo;
    }

    return new File([shrunk], photo.name, { type: shrunk.type });
  } catch {
    return photo;
  }
}
