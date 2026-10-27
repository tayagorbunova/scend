import { MAX_PHOTO_SIDE } from "@scend/contracts";
import sharp from "sharp";
import type { PreparedPhoto } from "../../background-removal/index.ts";

// Against decompression bombs: sharp's own default allows about 268 megapixels.
export const MAX_PHOTO_PIXELS = 64_000_000;
const PREPARED_PHOTO_QUALITY = 90;
// Measured: WebP at 80 is 32–44% smaller for 0.1–0.2 s; re-encoding Photoroom's PNG costs 0.7–1.4 s more.
const CUTOUT_QUALITY = 80;
const PHOTO_FORMATS = new Set(["jpeg", "png", "webp"]);

export type PhotoPreparation =
  | { status: "prepared"; photo: PreparedPhoto }
  | { status: "unreadable" }
  | { status: "heic" }
  | { status: "unsupported" }
  | { status: "too_many_pixels" };

export type EncodedImage = {
  data: Buffer;
  width: number;
  height: number;
};

async function readMetadata(file: Buffer) {
  try {
    return await sharp(file).metadata();
  } catch {
    return null;
  }
}

export async function preparePhoto(file: Buffer): Promise<PhotoPreparation> {
  const metadata = await readMetadata(file);

  if (!metadata) {
    return { status: "unreadable" };
  }

  if (metadata.format === "heif" && metadata.compression === "hevc") {
    return { status: "heic" };
  }

  if (!PHOTO_FORMATS.has(metadata.format)) {
    return { status: "unsupported" };
  }

  if (metadata.width * metadata.height > MAX_PHOTO_PIXELS) {
    return { status: "too_many_pixels" };
  }

  try {
    const pixels = sharp(file, { limitInputPixels: MAX_PHOTO_PIXELS })
      .autoOrient()
      .resize(MAX_PHOTO_SIDE, MAX_PHOTO_SIDE, { fit: "inside", withoutEnlargement: true });

    if (metadata.hasAlpha) {
      return {
        status: "prepared",
        photo: { data: await pixels.png().toBuffer(), type: "image/png" },
      };
    }

    const data = await pixels.jpeg({ quality: PREPARED_PHOTO_QUALITY }).toBuffer();

    return { status: "prepared", photo: { data, type: "image/jpeg" } };
  } catch {
    return { status: "unreadable" };
  }
}

export async function encodeCutout(cutout: Buffer): Promise<EncodedImage> {
  const { data, info } = await sharp(cutout)
    .webp({ quality: CUTOUT_QUALITY })
    .toBuffer({ resolveWithObject: true });

  return { data, width: info.width, height: info.height };
}
