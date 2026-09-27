import { BadRequestException, UnsupportedMediaTypeException } from "@nestjs/common";
import {
  MAX_PHOTO_SIZE,
  STAMP_EXPORT_SCALE,
  STAMP_HEIGHT,
  STAMP_THUMBNAIL_HEIGHT,
  STAMP_THUMBNAIL_WIDTH,
  STAMP_WIDTH,
  type PhotoType,
} from "@scend/contracts";
import sharp, { type FormatEnum, type Sharp } from "sharp";
import type { PreparedPhoto } from "../background-removal/background-remover.ts";

const MAX_PHOTO_PIXELS = 64_000_000;
const PHOTO_QUALITY = 80;
const PREPARED_PHOTO_QUALITY = 90;
const PHOTO_FORMATS: Record<PhotoType, keyof FormatEnum> = {
  "image/jpeg": "jpeg",
  "image/png": "png",
  "image/webp": "webp",
};

const FULL_PICTURE_WIDTH = STAMP_WIDTH * STAMP_EXPORT_SCALE;
const FULL_PICTURE_HEIGHT = STAMP_HEIGHT * STAMP_EXPORT_SCALE;
const MAX_STAMP_PICTURE_PIXELS = 2 * FULL_PICTURE_WIDTH * FULL_PICTURE_HEIGHT;
const STAMP_PICTURE_QUALITY = 80;
const STAMP_PICTURE_FORMATS: ReadonlyArray<keyof FormatEnum> = ["png", "webp"];

const UNREADABLE_IMAGE_MESSAGE = "The file isn't a readable image";
const HEIC_MESSAGE = "HEIC photos aren't supported yet, please use JPEG or PNG";
const UNSUPPORTED_PHOTO_MESSAGE = "Only JPEG, PNG and WebP photos are supported";
const UNSUPPORTED_STAMP_PICTURE_MESSAGE = "Stamp pictures must be PNG or WebP";

export type ProcessedImage = {
  data: Buffer;
  width: number;
  height: number;
};

export type ProcessedStampPicture = {
  full: ProcessedImage;
  thumbnail: ProcessedImage;
};

async function readImageMetadata(file: Buffer) {
  try {
    return await sharp(file).metadata();
  } catch {
    throw new BadRequestException(UNREADABLE_IMAGE_MESSAGE);
  }
}

export async function preparePhoto(file: Buffer): Promise<PreparedPhoto> {
  const { format, compression, hasAlpha } = await readImageMetadata(file);

  if (format === "heif" && compression === "hevc") {
    throw new UnsupportedMediaTypeException(HEIC_MESSAGE);
  }

  if (!format || !Object.values(PHOTO_FORMATS).includes(format)) {
    throw new UnsupportedMediaTypeException(UNSUPPORTED_PHOTO_MESSAGE);
  }

  try {
    const pixels = sharp(file, { limitInputPixels: MAX_PHOTO_PIXELS })
      .autoOrient()
      .resize(MAX_PHOTO_SIZE, MAX_PHOTO_SIZE, { fit: "inside", withoutEnlargement: true });

    if (hasAlpha) {
      return { data: await pixels.png().toBuffer(), type: "image/png" };
    }

    return {
      data: await pixels.jpeg({ quality: PREPARED_PHOTO_QUALITY }).toBuffer(),
      type: "image/jpeg",
    };
  } catch {
    throw new BadRequestException(UNREADABLE_IMAGE_MESSAGE);
  }
}

export async function encodeCutout(cutout: Buffer): Promise<ProcessedImage> {
  const { data, info } = await sharp(cutout)
    .webp({ quality: PHOTO_QUALITY })
    .toBuffer({ resolveWithObject: true });

  return { data, width: info.width, height: info.height };
}

async function encodeStampPicture(pixels: Sharp): Promise<ProcessedImage> {
  const { data, info } = await pixels
    .webp({ quality: STAMP_PICTURE_QUALITY })
    .toBuffer({ resolveWithObject: true });

  return { data, width: info.width, height: info.height };
}

export async function processStampPicture(file: Buffer): Promise<ProcessedStampPicture> {
  const { format } = await readImageMetadata(file);

  if (!format || !STAMP_PICTURE_FORMATS.includes(format)) {
    throw new UnsupportedMediaTypeException(UNSUPPORTED_STAMP_PICTURE_MESSAGE);
  }

  try {
    const resized = await sharp(file, { limitInputPixels: MAX_STAMP_PICTURE_PIXELS })
      .resize(FULL_PICTURE_WIDTH, FULL_PICTURE_HEIGHT, { fit: "fill" })
      .raw()
      .toBuffer({ resolveWithObject: true });
    const rawInput = {
      raw: {
        width: resized.info.width,
        height: resized.info.height,
        channels: resized.info.channels,
      },
    };

    const [full, thumbnail] = await Promise.all([
      encodeStampPicture(sharp(resized.data, rawInput)),
      encodeStampPicture(
        sharp(resized.data, rawInput).resize(STAMP_THUMBNAIL_WIDTH, STAMP_THUMBNAIL_HEIGHT, {
          fit: "fill",
        }),
      ),
    ]);

    return { full, thumbnail };
  } catch {
    throw new BadRequestException(UNREADABLE_IMAGE_MESSAGE);
  }
}
