import { readFile } from "node:fs/promises";
import { MAX_PHOTO_SIDE } from "@scend/contracts";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import {
  DIARY_PHOTO_SIDE,
  encodeCutout,
  MAX_PHOTO_PIXELS,
  preparePhoto,
  processDiaryPhoto,
} from "./photo-processing.ts";

function readFixture(name: string) {
  return readFile(new URL(`../../../test/fixtures/${name}`, import.meta.url));
}

async function prepare(file: Buffer) {
  const result = await preparePhoto(file);

  if (result.status !== "prepared") {
    throw new Error(`Expected a prepared photo, got ${result.status}`);
  }

  return result.photo;
}

describe("preparePhoto", () => {
  it("turns a sideways photo upright, shrinks it to the size limit and removes hidden data", async () => {
    const file = await readFixture("photo-sideways-with-gps.jpg");
    const original = await sharp(file).metadata();

    expect(original).toMatchObject({ width: 3000, height: 2000, orientation: 6 });
    expect(original.exif).toBeDefined();

    const photo = await prepare(file);
    const metadata = await sharp(photo.data).metadata();

    expect(photo.type).toBe("image/jpeg");
    expect(metadata).toMatchObject({ format: "jpeg", height: MAX_PHOTO_SIDE });
    expect(metadata.width).toBeLessThan(MAX_PHOTO_SIDE);
    expect(metadata.orientation).toBeUndefined();
    expect(metadata.exif).toBeUndefined();
    expect(metadata.xmp).toBeUndefined();
    expect(metadata.iptc).toBeUndefined();
    expect(metadata.icc).toBeUndefined();
  });

  it("keeps a transparent PNG as PNG with its transparency, without enlarging it", async () => {
    const photo = await prepare(await readFixture("photo-with-transparency.png"));
    const { channels } = await sharp(photo.data).stats();

    expect(photo.type).toBe("image/png");
    expect(await sharp(photo.data).metadata()).toMatchObject({
      format: "png",
      width: 400,
      height: 300,
      hasAlpha: true,
    });
    expect(channels[3]?.min).toBe(0);
  });

  it("sends a WebP without transparency on as JPEG", async () => {
    const webp = await sharp({
      create: { width: 30, height: 20, channels: 3, background: "#c47848" },
    })
      .webp()
      .toBuffer();

    expect((await prepare(webp)).type).toBe("image/jpeg");
  });

  it("refuses a file that isn't an image", async () => {
    expect(await preparePhoto(await readFixture("not-an-image.jpg"))).toEqual({
      status: "unreadable",
    });
  });

  it("refuses HEIC on its own terms, because its hidden data can't be removed first", async () => {
    expect(await preparePhoto(await readFixture("photo.heic"))).toEqual({ status: "heic" });
  });

  it("refuses formats other than JPEG, PNG and WebP", async () => {
    const gif = await sharp({ create: { width: 10, height: 10, channels: 3, background: "#000" } })
      .gif()
      .toBuffer();

    expect(await preparePhoto(gif)).toEqual({ status: "unsupported" });
  });

  it("refuses a small file that decodes into more pixels than the limit", async () => {
    const side = Math.ceil(Math.sqrt(MAX_PHOTO_PIXELS)) + 1;
    const png = await sharp({
      create: { width: side, height: side, channels: 3, background: "#e0458b" },
    })
      .png()
      .toBuffer();

    expect(await preparePhoto(png)).toEqual({ status: "too_many_pixels" });
  });
});

describe("encodeCutout", () => {
  it("stores the cutout as WebP, keeping its size and transparency", async () => {
    const cutout = await sharp({
      create: { width: 120, height: 80, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    })
      .png()
      .toBuffer();

    const encoded = await encodeCutout(cutout);

    expect(encoded).toMatchObject({ width: 120, height: 80 });
    expect(await sharp(encoded.data).metadata()).toMatchObject({ format: "webp", hasAlpha: true });
  });
});

describe("processDiaryPhoto", () => {
  it("turns a sideways diary photo upright, shrinks it to the diary size and removes hidden data", async () => {
    const result = await processDiaryPhoto(await readFixture("photo-sideways-with-gps.jpg"));

    if (result.status !== "processed") {
      throw new Error(`Expected a processed photo, got ${result.status}`);
    }

    const metadata = await sharp(result.photo.data).metadata();

    expect(result.photo).toMatchObject({ height: DIARY_PHOTO_SIDE, width: 1067 });
    expect(metadata).toMatchObject({ format: "webp", width: 1067, height: DIARY_PHOTO_SIDE });
    expect(metadata.orientation).toBeUndefined();
    expect(metadata.exif).toBeUndefined();
  });

  it("refuses HEIC like the cutout pipeline does", async () => {
    expect(await processDiaryPhoto(await readFixture("photo.heic"))).toEqual({ status: "heic" });
  });
});
