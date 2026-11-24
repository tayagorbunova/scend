import { MAX_PHOTO_SIDE } from "@scend/contracts";
import sharp, { type Metadata } from "sharp";
import type { PreparedPhoto } from "../../background-removal/background-remover.ts";

export const MAX_PHOTO_PIXELS = 64_000_000;
const PREPARED_PHOTO_QUALITY = 90;
const CUTOUT_QUALITY = 80;
const PHOTO_QUALITY = 80;
export const DIARY_PHOTO_SIDE = 1600;
const PHOTO_FORMATS = new Set(["jpeg", "png", "webp"]);

type PhotoRejection =
  | { status: "unreadable" }
  | { status: "heic" }
  | { status: "unsupported" }
  | { status: "too_many_pixels" };

type PhotoCheck = { status: "accepted"; metadata: Metadata } | PhotoRejection;

export type PhotoPreparation = { status: "prepared"; photo: PreparedPhoto } | PhotoRejection;

export type EncodedImage = {
  data: Buffer;
  width: number;
  height: number;
};

export type PhotoProcessing = { status: "processed"; photo: EncodedImage } | PhotoRejection;

async function readMetadata(file: Buffer) {
  try {
    return await sharp(file).metadata();
  } catch {
    return null;
  }
}

async function checkPhoto(file: Buffer): Promise<PhotoCheck> {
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

  return { status: "accepted", metadata };
}

export async function preparePhoto(file: Buffer): Promise<PhotoPreparation> {
  const check = await checkPhoto(file);

  if (check.status !== "accepted") {
    return check;
  }

  try {
    const pixels = sharp(file, { limitInputPixels: MAX_PHOTO_PIXELS })
      .autoOrient()
      .resize(MAX_PHOTO_SIDE, MAX_PHOTO_SIDE, { fit: "inside", withoutEnlargement: true });

    if (check.metadata.hasAlpha) {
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

async function processPhoto(file: Buffer, maxSide: number): Promise<PhotoProcessing> {
  const check = await checkPhoto(file);

  if (check.status !== "accepted") {
    return check;
  }

  try {
    const { data, info } = await sharp(file, { limitInputPixels: MAX_PHOTO_PIXELS })
      .autoOrient()
      .resize(maxSide, maxSide, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: PHOTO_QUALITY })
      .toBuffer({ resolveWithObject: true });

    return { status: "processed", photo: { data, width: info.width, height: info.height } };
  } catch {
    return { status: "unreadable" };
  }
}

export function processDiaryPhoto(file: Buffer) {
  return processPhoto(file, DIARY_PHOTO_SIDE);
}

export function processStampPhoto(file: Buffer) {
  return processPhoto(file, MAX_PHOTO_SIDE);
}
