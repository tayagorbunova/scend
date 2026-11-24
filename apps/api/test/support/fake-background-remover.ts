import sharp from "sharp";
import type {
  BackgroundRemovalResult,
  BackgroundRemover,
  PreparedPhoto,
} from "../../src/background-removal/background-remover.ts";

const SUBJECT_COLOR = { r: 196, g: 120, b: 72, alpha: 1 };
const TRANSPARENT = { r: 0, g: 0, b: 0, alpha: 0 };
const SUBJECT_SHARE = 0.8;

async function createCutout(photo: PreparedPhoto) {
  const { width, height } = await sharp(photo.data).metadata();
  const subjectWidth = Math.round(width * SUBJECT_SHARE);
  const subjectHeight = Math.round(height * SUBJECT_SHARE);

  return sharp({ create: { width, height, channels: 4, background: TRANSPARENT } })
    .composite([
      {
        input: {
          create: {
            width: subjectWidth,
            height: subjectHeight,
            channels: 4,
            background: SUBJECT_COLOR,
          },
        },
        gravity: "centre",
      },
    ])
    .webp()
    .toBuffer();
}

export class FakeBackgroundRemover implements Pick<BackgroundRemover, "removeBackground"> {
  readonly receivedPhotos: PreparedPhoto[] = [];

  private readonly queuedResults: BackgroundRemovalResult[] = [];

  respondWith(result: BackgroundRemovalResult) {
    this.queuedResults.push(result);
  }

  async removeBackground(photo: PreparedPhoto): Promise<BackgroundRemovalResult> {
    this.receivedPhotos.push(photo);
    const queuedResult = this.queuedResults.shift();

    if (queuedResult) {
      return queuedResult;
    }

    return { status: "removed", cutout: await createCutout(photo), uncertaintyScore: 0 };
  }
}
