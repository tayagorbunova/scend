import type { PhotoWarning } from "@scend/contracts";
import sharp from "sharp";
import type {
  BackgroundRemovalResult,
  PreparedPhoto,
} from "../background-removal/background-remover.ts";

type RemovedBackground = Extract<BackgroundRemovalResult, { status: "removed" }>;

const KEPT_ALPHA = 128;
const NEARLY_EMPTY_SHARE = 0.01;
const BARELY_CHANGED_SHARE = 0.9;
const UNCERTAIN_SCORE = 0.7;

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

export async function getCutoutWarning(
  photo: PreparedPhoto,
  removal: RemovedBackground,
): Promise<PhotoWarning | null> {
  const [photoPixels, keptPixels] = await Promise.all([
    countPixels(photo.data),
    countKeptPixels(removal.cutout),
  ]);
  const keptShare = keptPixels / photoPixels;

  if (keptShare < NEARLY_EMPTY_SHARE) {
    return "nearly_empty";
  }

  if (keptShare >= BARELY_CHANGED_SHARE) {
    return "barely_changed";
  }

  if (removal.uncertaintyScore !== null && removal.uncertaintyScore >= UNCERTAIN_SCORE) {
    return "uncertain";
  }

  return null;
}
