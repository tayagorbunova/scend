import { MAX_PHOTO_SIDE } from "@scend/contracts";

type Size = {
  width: number;
  height: number;
};

const LOSSLESS_TYPES = new Set(["image/png", "image/webp"]);

export const JPEG_QUALITY = 0.9;

export function getShrinkSize(size: Size): Size | null {
  const scale = MAX_PHOTO_SIDE / Math.max(size.width, size.height);

  if (scale >= 1) {
    return null;
  }

  return { width: Math.round(size.width * scale), height: Math.round(size.height * scale) };
}

export function getShrunkType(type: string) {
  return LOSSLESS_TYPES.has(type) ? "image/png" : "image/jpeg";
}

export function isWorthUploading(originalBytes: number, shrunkBytes: number) {
  return shrunkBytes < originalBytes;
}
