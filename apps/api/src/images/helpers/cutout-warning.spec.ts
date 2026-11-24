import type { PhotoWarning } from "@scend/contracts";
import sharp from "sharp";
import { beforeAll, describe, expect, it } from "vitest";
import { getCutoutWarning } from "./cutout-warning.ts";

const PHOTO_WIDTH = 400;
const PHOTO_HEIGHT = 600;
const SUBJECT_COLOR = { r: 196, g: 120, b: 72 };
const TRANSPARENT = { r: 0, g: 0, b: 0, alpha: 0 };

type CutoutShape = {
  width: number;
  height: number;
  subjectOpacity?: number;
};

type WarningCase = {
  case: string;
  cutout: CutoutShape;
  uncertaintyScore: number | null;
  warning: PhotoWarning | null;
};

function createCutout({ width, height, subjectOpacity = 1 }: CutoutShape) {
  return sharp({ create: { width, height, channels: 4, background: TRANSPARENT } })
    .composite([
      {
        input: {
          create: {
            width,
            height,
            channels: 4,
            background: { ...SUBJECT_COLOR, alpha: subjectOpacity },
          },
        },
      },
    ])
    .webp({ lossless: true })
    .toBuffer();
}

describe("getCutoutWarning", () => {
  let photo: Buffer;

  beforeAll(async () => {
    photo = await sharp({
      create: { width: PHOTO_WIDTH, height: PHOTO_HEIGHT, channels: 3, background: SUBJECT_COLOR },
    })
      .jpeg()
      .toBuffer();
  });

  it.each<WarningCase>([
    {
      case: "a clean cutout",
      cutout: { width: 200, height: 300 },
      uncertaintyScore: 0.2,
      warning: null,
    },
    {
      case: "no uncertainty score",
      cutout: { width: 200, height: 300 },
      uncertaintyScore: null,
      warning: null,
    },
    {
      case: "a score of 0.69",
      cutout: { width: 200, height: 300 },
      uncertaintyScore: 0.69,
      warning: null,
    },
    {
      case: "a score of 0.7",
      cutout: { width: 200, height: 300 },
      uncertaintyScore: 0.7,
      warning: "uncertain",
    },
    {
      case: "exactly 1% of the photo kept",
      cutout: { width: 40, height: 60 },
      uncertaintyScore: 0,
      warning: null,
    },
    {
      case: "less than 1% of the photo kept",
      cutout: { width: 40, height: 59 },
      uncertaintyScore: 0,
      warning: "nearly_empty",
    },
    {
      case: "a cutout less than half opaque",
      cutout: { width: 400, height: 600, subjectOpacity: 0.4 },
      uncertaintyScore: 0,
      warning: "nearly_empty",
    },
    {
      case: "a cutout at alpha 127",
      cutout: { width: 400, height: 600, subjectOpacity: 127 / 255 },
      uncertaintyScore: 0,
      warning: "nearly_empty",
    },
    {
      case: "a cutout at alpha 128",
      cutout: { width: 400, height: 600, subjectOpacity: 128 / 255 },
      uncertaintyScore: 0,
      warning: "barely_changed",
    },
    {
      case: "just under 90% of the photo kept",
      cutout: { width: 400, height: 539 },
      uncertaintyScore: 0,
      warning: null,
    },
    {
      case: "90% of the photo kept",
      cutout: { width: 400, height: 540 },
      uncertaintyScore: 0,
      warning: "barely_changed",
    },
    {
      case: "almost nothing kept with an uncertain score",
      cutout: { width: 40, height: 40 },
      uncertaintyScore: 1,
      warning: "nearly_empty",
    },
    {
      case: "everything kept with an uncertain score",
      cutout: { width: 400, height: 600 },
      uncertaintyScore: 1,
      warning: "barely_changed",
    },
  ])("answers $warning for $case", async ({ cutout, uncertaintyScore, warning }) => {
    expect(
      await getCutoutWarning({ photo, cutout: await createCutout(cutout), uncertaintyScore }),
    ).toBe(warning);
  });
});
