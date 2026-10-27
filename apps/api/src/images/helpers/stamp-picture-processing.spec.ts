import { readFile } from "node:fs/promises";
import {
  STAMP_EXPORT_SCALE,
  STAMP_HEIGHT,
  STAMP_THUMBNAIL_HEIGHT,
  STAMP_THUMBNAIL_WIDTH,
  STAMP_WIDTH,
} from "@scend/contracts";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { MAX_STAMP_PICTURE_PIXELS, processStampPicture } from "./stamp-picture-processing.ts";

const PICTURE_WIDTH = STAMP_WIDTH * STAMP_EXPORT_SCALE;
const PICTURE_HEIGHT = STAMP_HEIGHT * STAMP_EXPORT_SCALE;
const HALF_TRANSPARENT_PINK = { r: 224, g: 69, b: 139, alpha: 0.5 };

function readFixture(name: string) {
  return readFile(new URL(`../../../test/fixtures/${name}`, import.meta.url));
}

function createPicture(format: "png" | "webp", width: number, height: number) {
  return sharp({ create: { width, height, channels: 4, background: HALF_TRANSPARENT_PINK } })
    .toFormat(format)
    .toBuffer();
}

async function process(file: Buffer) {
  const result = await processStampPicture(file);

  if (result.status !== "processed") {
    throw new Error(`Expected a processed stamp picture, got ${result.status}`);
  }

  return result.picture;
}

describe("processStampPicture", () => {
  it.each([
    { format: "png", width: PICTURE_WIDTH - 1, height: PICTURE_HEIGHT + 1 },
    { format: "webp", width: PICTURE_WIDTH, height: PICTURE_HEIGHT },
  ] as const)(
    "turns a $format picture into a full picture and a thumbnail at exact sizes, keeping transparency",
    async ({ format, width, height }) => {
      const picture = await process(await createPicture(format, width, height));

      expect(picture.full).toMatchObject({ width: PICTURE_WIDTH, height: PICTURE_HEIGHT });
      expect(await sharp(picture.full.data).metadata()).toMatchObject({
        format: "webp",
        width: PICTURE_WIDTH,
        height: PICTURE_HEIGHT,
        hasAlpha: true,
      });
      expect(await sharp(picture.thumbnail.data).metadata()).toMatchObject({
        format: "webp",
        width: STAMP_THUMBNAIL_WIDTH,
        height: STAMP_THUMBNAIL_HEIGHT,
        hasAlpha: true,
      });
    },
  );

  it("refuses a file that isn't an image", async () => {
    expect(await processStampPicture(await readFixture("not-an-image.jpg"))).toEqual({
      status: "unreadable",
    });
  });

  it.each(["photo-sideways-with-gps.jpg", "photo.heic"])(
    "refuses %s, because the editor only exports PNG or WebP",
    async (fixture) => {
      expect(await processStampPicture(await readFixture(fixture))).toEqual({
        status: "unsupported",
      });
    },
  );

  it("refuses a picture with more pixels than the limit", async () => {
    const width = PICTURE_WIDTH * 2;
    const png = await createPicture("png", width, MAX_STAMP_PICTURE_PIXELS / width + 1);

    expect(await processStampPicture(png)).toEqual({ status: "too_many_pixels" });
  });
});
