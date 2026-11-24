import { readFile } from "node:fs/promises";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { apiErrorSchema, diaryPhotoSchema } from "@scend/contracts";
import { eq } from "drizzle-orm";
import sharp from "sharp";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { DatabaseService } from "../../src/database/database.service.ts";
import { cutoutUsage } from "../../src/images/images.schema.ts";
import { createTestApp } from "../support/create-test-app.ts";
import { FakeBackgroundRemover } from "../support/fake-background-remover.ts";
import { FakeStorage } from "../support/fake-storage.ts";
import { createDiaryPhotoFile, postDiaryPhoto } from "../support/test-diary.ts";
import { signUpTestUser } from "../support/test-users.ts";

function readFixture(name: string) {
  return readFile(new URL(`../fixtures/${name}`, import.meta.url));
}

describe("uploading a diary photo", () => {
  let app: NestExpressApplication;
  let storage: FakeStorage;
  let backgroundRemover: FakeBackgroundRemover;

  beforeAll(async () => {
    storage = new FakeStorage();
    backgroundRemover = new FakeBackgroundRemover();
    app = await createTestApp({ storage, backgroundRemover });
  });

  afterAll(async () => {
    await app.close();
  });

  it("stores the photo upright as WebP and answers its size and a link", async () => {
    const user = await signUpTestUser(app);

    const response = await postDiaryPhoto(user, await readFixture("photo-sideways-with-gps.jpg"));

    expect(response.status).toBe(201);

    const photo = diaryPhotoSchema.parse(response.body);
    const stored = storage.files.get(`users/${user.id}/${photo.id}.webp`);

    expect(photo).toMatchObject({ width: 1067, height: 1600 });
    expect(photo.url).toContain(photo.id);
    expect(stored?.contentType).toBe("image/webp");
    expect(await sharp(stored?.body).metadata()).toMatchObject({ width: 1067, height: 1600 });
  });

  it("never calls background removal or uses the daily cutout limit, because diary photos keep their background", async () => {
    const user = await signUpTestUser(app);
    const removalsBefore = backgroundRemover.receivedPhotos.length;

    await postDiaryPhoto(user, await createDiaryPhotoFile()).expect(201);

    expect(backgroundRemover.receivedPhotos.length).toBe(removalsBefore);
    expect(
      await app.get(DatabaseService).db.$count(cutoutUsage, eq(cutoutUsage.userId, user.id)),
    ).toBe(0);
  });

  it("answers 400 UNREADABLE_IMAGE for a file that isn't an image", async () => {
    const user = await signUpTestUser(app);

    const response = await postDiaryPhoto(user, await readFixture("not-an-image.jpg")).expect(400);

    expect(apiErrorSchema.parse(response.body).code).toBe("UNREADABLE_IMAGE");
  });
});
