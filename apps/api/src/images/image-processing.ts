import { BadRequestException, UnsupportedMediaTypeException } from "@nestjs/common";
import {
  STAMP_EXPORT_SCALE,
  STAMP_HEIGHT,
  STAMP_THUMBNAIL_HEIGHT,
  STAMP_THUMBNAIL_WIDTH,
  STAMP_WIDTH,
} from "@scend/contracts";
import sharp, { type FormatEnum } from "sharp";

const MAX_PHOTO_SIZE = 2048;
const PHOTO_QUALITY = 80;
const PHOTO_FORMATS: ReadonlyArray<keyof FormatEnum> = ["jpeg", "png", "webp"];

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

export async function processPhoto(file: Buffer): Promise<ProcessedImage> {
  const { format, compression } = await readImageMetadata(file);

  if (format === "heif" && compression === "hevc") {
    throw new UnsupportedMediaTypeException(HEIC_MESSAGE);
  }

  if (!format || !PHOTO_FORMATS.includes(format)) {
    throw new UnsupportedMediaTypeException(UNSUPPORTED_PHOTO_MESSAGE);
  }

  try {
    const { data, info } = await sharp(file)
      .autoOrient()
      .resize(MAX_PHOTO_SIZE, MAX_PHOTO_SIZE, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: PHOTO_QUALITY })
      .toBuffer({ resolveWithObject: true });

    return { data, width: info.width, height: info.height };
  } catch {
    throw new BadRequestException(UNREADABLE_IMAGE_MESSAGE);
  }
}

async function resizeStampPicture(
  file: Buffer,
  width: number,
  height: number,
): Promise<ProcessedImage> {
  const { data, info } = await sharp(file)
    .resize(width, height, { fit: "fill" })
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
    const [full, thumbnail] = await Promise.all([
      resizeStampPicture(file, STAMP_WIDTH * STAMP_EXPORT_SCALE, STAMP_HEIGHT * STAMP_EXPORT_SCALE),
      resizeStampPicture(file, STAMP_THUMBNAIL_WIDTH, STAMP_THUMBNAIL_HEIGHT),
    ]);

    return { full, thumbnail };
  } catch {
    throw new BadRequestException(UNREADABLE_IMAGE_MESSAGE);
  }
}
