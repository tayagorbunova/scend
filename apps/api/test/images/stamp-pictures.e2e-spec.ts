import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import type { NestExpressApplication } from "@nestjs/platform-express";
import {
  apiErrorSchema,
  MAX_IMAGE_UPLOAD_BYTES,
  STAMP_EXPORT_SCALE,
  STAMP_HEIGHT,
  STAMP_WIDTH,
  uploadedStampPictureSchema,
} from "@scend/contracts";
import { eq } from "drizzle-orm";
import sharp from "sharp";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { DatabaseService } from "../../src/database/database.service.ts";
import { cutoutUsage } from "../../src/images/images.schema.ts";
import { createTestApp } from "../support/create-test-app.ts";
import { FakeBackgroundRemover } from "../support/fake-background-remover.ts";
import { FakeStorage } from "../support/fake-storage.ts";
import { WEB_ORIGIN } from "../support/test-environment.ts";
import { signUpTestUser, type TestUser } from "../support/test-users.ts";

const PICTURE_WIDTH = STAMP_WIDTH * STAMP_EXPORT_SCALE;
const PICTURE_HEIGHT = STAMP_HEIGHT * STAMP_EXPORT_SCALE;
const HALF_TRANSPARENT_PINK = { r: 224, g: 69, b: 139, alpha: 0.5 };

function getFixturePath(name: string) {
  return fileURLToPath(new URL(`../fixtures/${name}`, import.meta.url));
}

function createPicture(width: number, height: number) {
  return sharp({ create: { width, height, channels: 4, background: HALF_TRANSPARENT_PINK } })
    .png()
    .toBuffer();
}

describe("uploading a stamp picture", () => {
  let app: NestExpressApplication;
  let storage: FakeStorage;
  let backgroundRemover: FakeBackgroundRemover;
  let user: TestUser;

  function postStampPicture(uploader: TestUser) {
    return uploader.agent.post("/images/stamp-pictures").set("Origin", WEB_ORIGIN);
  }

  beforeAll(async () => {
    storage = new FakeStorage();
    backgroundRemover = new FakeBackgroundRemover();
    app = await createTestApp({ storage, backgroundRemover });
  });

  beforeEach(async () => {
    user = await signUpTestUser(app);
  });

  afterAll(async () => {
    await app.close();
  });

  it("stores the full picture and its thumbnail as WebP and answers with only the id", async () => {
    const upload = await createPicture(PICTURE_WIDTH, PICTURE_HEIGHT);

    const response = await postStampPicture(user).attach("file", upload, "stamp.png").expect(201);
    const picture = uploadedStampPictureSchema.parse(response.body);
    const userKeys = [...storage.files.keys()].filter((key) => key.includes(user.id)).sort();

    expect(response.body).toEqual({ id: picture.id });
    expect(userKeys).toEqual([
      `users/${user.id}/${picture.id}-thumbnail.webp`,
      `users/${user.id}/${picture.id}.webp`,
    ]);
    expect(userKeys.map((key) => storage.files.get(key)?.contentType)).toEqual([
      "image/webp",
      "image/webp",
    ]);
  });

  it("never calls Photoroom or uses a daily cutout", async () => {
    const sentBefore = backgroundRemover.receivedPhotos.length;

    await postStampPicture(user)
      .attach("file", await createPicture(PICTURE_WIDTH, PICTURE_HEIGHT), "stamp.png")
      .expect(201);

    expect(backgroundRemover.receivedPhotos).toHaveLength(sentBefore);
    expect(
      await app.get(DatabaseService).db.$count(cutoutUsage, eq(cutoutUsage.userId, user.id)),
    ).toBe(0);
  });

  it.each([
    {
      case: "a file that isn't an image",
      status: 400,
      code: "UNREADABLE_IMAGE",
      message: "The file isn't a readable image",
      createUpload: () => readFile(getFixturePath("not-an-image.jpg")),
    },
    {
      case: "a JPEG",
      status: 415,
      code: "UNSUPPORTED_IMAGE_TYPE",
      message: "Stamp pictures must be PNG or WebP",
      createUpload: () => readFile(getFixturePath("photo-sideways-with-gps.jpg")),
    },
    {
      case: "a picture with more pixels than the limit",
      status: 400,
      code: "TOO_MANY_PIXELS",
      message: "The stamp picture has more pixels than the limit",
      createUpload: () => createPicture(PICTURE_WIDTH * 2, PICTURE_HEIGHT + 1),
    },
  ])(
    "answers $status to $case, storing nothing",
    async ({ status, code, message, createUpload }) => {
      const filesBefore = storage.files.size;

      const response = await postStampPicture(user)
        .attach("file", await createUpload(), "stamp.png")
        .expect(status);

      expect(apiErrorSchema.parse(response.body)).toEqual({ code, message });
      expect(storage.files.size).toBe(filesBefore);
    },
  );

  it("answers 413 to a file over 15 MB, storing nothing", async () => {
    const filesBefore = storage.files.size;

    const response = await postStampPicture(user)
      .attach("file", Buffer.alloc(MAX_IMAGE_UPLOAD_BYTES + 1), "stamp.png")
      .expect(413);

    expect(apiErrorSchema.parse(response.body).code).toBe("TOO_LARGE");
    expect(storage.files.size).toBe(filesBefore);
  });
});
