import type { PhotoWarning } from "@scend/contracts";
import sharp from "sharp";

const KEPT_ALPHA = 128;
const KEPT_MASK_VALUE = 255;
const NEARLY_EMPTY_SHARE = 0.01;
const BARELY_CHANGED_SHARE = 0.9;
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
  const keptMask = await sharp(cutout)
    .ensureAlpha()
    .extractChannel(3)
    .threshold(KEPT_ALPHA, { grayscale: false })
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { channels } = await sharp(keptMask.data, { raw: keptMask.info }).stats();
  const maskSum = channels.reduce((sum, channel) => sum + channel.sum, 0);

  return maskSum / KEPT_MASK_VALUE;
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
