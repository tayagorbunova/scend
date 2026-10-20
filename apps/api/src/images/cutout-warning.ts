import type { PhotoWarning } from "@scend/contracts";
import sharp from "sharp";

const KEPT_ALPHA = 128;
// Measured: real bottles kept 11–43% of the photo, a blank wall 97%.
const NEARLY_EMPTY_SHARE = 0.01;
const BARELY_CHANGED_SHARE = 0.9;
// Measured: good cutouts scored up to 0.5, failed ones 1.0.
const UNCERTAIN_SCORE = 0.7;

type CutoutResult = {
  photo: Buffer;
  cutout: Buffer;
  uncertaintyScore: number | null;
};

async function countPixels(image: Buffer) {
  const { width, height } = await sharp(image).metadata();

  return width * height;
}

async function countKeptPixels(cutout: Buffer) {
  const alpha = await sharp(cutout).ensureAlpha().extractChannel(3).raw().toBuffer();
  let keptPixels = 0;

  for (const value of alpha) {
    if (value >= KEPT_ALPHA) {
      keptPixels += 1;
    }
  }

  return keptPixels;
}

export async function getCutoutWarning({
  photo,
  cutout,
  uncertaintyScore,
}: CutoutResult): Promise<PhotoWarning | null> {
  const [photoPixels, keptPixels] = await Promise.all([
    countPixels(photo),
    countKeptPixels(cutout),
  ]);
  const keptShare = keptPixels / photoPixels;

  if (keptShare < NEARLY_EMPTY_SHARE) {
    return "nearly_empty";
  }

  if (keptShare >= BARELY_CHANGED_SHARE) {
    return "barely_changed";
  }

  if (uncertaintyScore !== null && uncertaintyScore >= UNCERTAIN_SCORE) {
    return "uncertain";
  }

  return null;
}
