import { BadRequestException, UnsupportedMediaTypeException } from "@nestjs/common";
import sharp, { type FormatEnum } from "sharp";

const MAX_PHOTO_SIZE = 2048;
const PHOTO_QUALITY = 80;
const PHOTO_FORMATS: ReadonlyArray<keyof FormatEnum> = ["jpeg", "png", "webp"];

const UNREADABLE_IMAGE_MESSAGE = "The file isn't a readable image";
const HEIC_MESSAGE = "HEIC photos aren't supported yet, please use JPEG or PNG";
const UNSUPPORTED_PHOTO_MESSAGE = "Only JPEG, PNG and WebP photos are supported";

export type ProcessedImage = {
  data: Buffer;
  width: number;
  height: number;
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
