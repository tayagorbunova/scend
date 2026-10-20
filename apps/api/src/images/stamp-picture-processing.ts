import {
  STAMP_EXPORT_SCALE,
  STAMP_HEIGHT,
  STAMP_THUMBNAIL_HEIGHT,
  STAMP_THUMBNAIL_WIDTH,
  STAMP_WIDTH,
} from "@scend/contracts";
import sharp, { type Sharp } from "sharp";
import type { EncodedImage } from "./photo-processing.ts";

const PICTURE_WIDTH = STAMP_WIDTH * STAMP_EXPORT_SCALE;
const PICTURE_HEIGHT = STAMP_HEIGHT * STAMP_EXPORT_SCALE;
// Against decompression bombs: sharp's own default allows about 268 megapixels.
export const MAX_STAMP_PICTURE_PIXELS = 2 * PICTURE_WIDTH * PICTURE_HEIGHT;
const STAMP_PICTURE_QUALITY = 80;
const STAMP_PICTURE_FORMATS = new Set(["png", "webp"]);

export type StampPictureProcessing =
  | { status: "processed"; picture: { full: EncodedImage; thumbnail: EncodedImage } }
  | { status: "unreadable" }
  | { status: "unsupported" }
  | { status: "too_many_pixels" };

async function readMetadata(file: Buffer) {
  try {
    return await sharp(file).metadata();
  } catch {
    return null;
  }
}

async function encode(pixels: Sharp): Promise<EncodedImage> {
  const { data, info } = await pixels
    .webp({ quality: STAMP_PICTURE_QUALITY })
    .toBuffer({ resolveWithObject: true });

  return { data, width: info.width, height: info.height };
}

export async function processStampPicture(file: Buffer): Promise<StampPictureProcessing> {
  const metadata = await readMetadata(file);

  if (!metadata) {
    return { status: "unreadable" };
  }

  if (!STAMP_PICTURE_FORMATS.has(metadata.format)) {
    return { status: "unsupported" };
  }

  if (metadata.width * metadata.height > MAX_STAMP_PICTURE_PIXELS) {
    return { status: "too_many_pixels" };
  }

  try {
    const resized = await sharp(file, { limitInputPixels: MAX_STAMP_PICTURE_PIXELS })
      .resize(PICTURE_WIDTH, PICTURE_HEIGHT, { fit: "fill" })
      .raw()
      .toBuffer({ resolveWithObject: true });
    const raw = {
      raw: {
        width: resized.info.width,
        height: resized.info.height,
        channels: resized.info.channels,
      },
    };

    const [full, thumbnail] = await Promise.all([
      encode(sharp(resized.data, raw)),
      encode(
        sharp(resized.data, raw).resize(STAMP_THUMBNAIL_WIDTH, STAMP_THUMBNAIL_HEIGHT, {
          fit: "fill",
        }),
      ),
    ]);

    return { status: "processed", picture: { full, thumbnail } };
  } catch {
    return { status: "unreadable" };
  }
}
