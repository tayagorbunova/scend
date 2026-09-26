import { fileURLToPath } from "node:url";
import type { NestExpressApplication } from "@nestjs/platform-express";
import {
  MAX_IMAGE_UPLOAD_BYTES,
  STAMP_EXPORT_SCALE,
  STAMP_HEIGHT,
  STAMP_THUMBNAIL_HEIGHT,
  STAMP_THUMBNAIL_WIDTH,
  STAMP_WIDTH,
  type UploadedPhoto,
  type UploadedStampPicture,
} from "@scend/contracts";
import { eq } from "drizzle-orm";
import sharp from "sharp";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AuthService } from "../src/auth/auth.service.ts";
import { DatabaseService } from "../src/db/database.service.ts";
import { images } from "../src/db/schema/index.ts";
import { createTestApp } from "./create-test-app.ts";
import { FakeStorage } from "./fake-storage.ts";
import { signUpTestUser, type TestUser } from "./test-users.ts";

type ImageRow = typeof images.$inferSelect;

const MAX_PHOTO_SIZE = 2048;
const MAX_PHOTO_PIXELS = 64_000_000;
const HEIC_MESSAGE = "HEIC photos aren't supported yet, please use JPEG or PNG";
const PICTURE_WIDTH = STAMP_WIDTH * STAMP_EXPORT_SCALE;
const PICTURE_HEIGHT = STAMP_HEIGHT * STAMP_EXPORT_SCALE;
const MAX_STAMP_PICTURE_PIXELS = 2 * PICTURE_WIDTH * PICTURE_HEIGHT;

function getFixturePath(name: string) {
  return fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url));
}

const SIDEWAYS_JPEG = getFixturePath("photo-sideways-with-gps.jpg");
const TRANSPARENT_PNG = getFixturePath("photo-with-transparency.png");
const HEIC_PHOTO = getFixturePath("photo.heic");
const TEXT_FILE = getFixturePath("not-an-image.jpg");

function createStampPicture(format: "png" | "webp", width: number, height: number) {
  return sharp({
    create: { width, height, channels: 4, background: { r: 224, g: 69, b: 139, alpha: 0.5 } },
  })
    .toFormat(format)
    .toBuffer();
}

describe("images", () => {
  let app: NestExpressApplication;
  let storage: FakeStorage;
  let webOrigin: string;
  let owner: TestUser;

  function postPhoto(user: TestUser) {
    return user.agent.post("/images/photos").set("Origin", webOrigin);
  }

  function postStampPicture(user: TestUser) {
    return user.agent.post("/images/stamp-pictures").set("Origin", webOrigin);
  }

  async function getImageRow(id: ImageRow["id"]) {
    const [row] = await app.get(DatabaseService).db.select().from(images).where(eq(images.id, id));

    return row;
  }

  function getStoredFile(key: ImageRow["thumbnailStorageKey"]) {
    const file = key ? storage.files.get(key) : undefined;

    if (!file) {
      throw new Error(`Nothing stored under ${key}`);
    }

    return file;
  }

  beforeAll(async () => {
    storage = new FakeStorage();
    app = await createTestApp(storage);
    webOrigin = app.get(AuthService).config.webOrigin;

    owner = await signUpTestUser(app);
  });

  afterAll(async () => {
    await app?.close();
  });

  describe("POST /images/photos", () => {
    it("rejects signed-out uploads", async () => {
      await request(app.getHttpServer())
        .post("/images/photos")
        .set("Origin", webOrigin)
        .expect(401);
    });

    it("rejects uploads from another website", async () => {
      await owner.agent
        .post("/images/photos")
        .set("Origin", "https://attacker.example")
        .expect(403);
    });

    it("stores a sideways photo upright, within the size limit, without metadata", async () => {
      expect(await sharp(SIDEWAYS_JPEG).metadata()).toMatchObject({
        width: 3000,
        height: 2000,
        orientation: 6,
      });

      const response = await postPhoto(owner).attach("file", SIDEWAYS_JPEG).expect(201);
      const photo = response.body as UploadedPhoto;
      const row = await getImageRow(photo.id);
      const file = getStoredFile(row.storageKey);
      const stored = await sharp(file.body).metadata();

      expect(photo.height).toBe(MAX_PHOTO_SIZE);
      expect(photo.width).toBeLessThan(photo.height);
      expect(photo.url).toBe(await storage.createSignedReadUrl(row.storageKey));

      expect(row).toMatchObject({
        userId: owner.id,
        kind: "photo",
        storageKey: `users/${owner.id}/${photo.id}.webp`,
        thumbnailStorageKey: null,
        width: photo.width,
        height: photo.height,
      });

      expect(file.contentType).toBe("image/webp");
      expect(stored).toMatchObject({ format: "webp", width: photo.width, height: photo.height });
      expect(stored.orientation).toBeUndefined();
      expect(stored.exif).toBeUndefined();
      expect(stored.xmp).toBeUndefined();
      expect(stored.iptc).toBeUndefined();
      expect(stored.icc).toBeUndefined();
    });

    it("keeps a PNG's transparency and never enlarges it", async () => {
      const response = await postPhoto(owner).attach("file", TRANSPARENT_PNG).expect(201);
      const photo = response.body as UploadedPhoto;
      const row = await getImageRow(photo.id);
      const stored = sharp(getStoredFile(row.storageKey).body);
      const { channels } = await stored.stats();

      expect(photo).toMatchObject({ width: 400, height: 300 });
      expect(await stored.metadata()).toMatchObject({ format: "webp", hasAlpha: true });
      expect(channels[3].min).toBe(0);
    });

    it("rejects a file that isn't an image", async () => {
      await postPhoto(owner).attach("file", TEXT_FILE).expect(400);
    });

    it("rejects HEIC photos with a clear message", async () => {
      const response = await postPhoto(owner).attach("file", HEIC_PHOTO).expect(415);

      expect((response.body as { message: string }).message).toBe(HEIC_MESSAGE);
    });

    it("rejects files over the upload limit", async () => {
      await postPhoto(owner)
        .attach("file", Buffer.alloc(MAX_IMAGE_UPLOAD_BYTES + 1), "huge.jpg")
        .expect(413);
    });

    it("rejects a small file that decodes into more pixels than the limit", async () => {
      const side = Math.sqrt(MAX_PHOTO_PIXELS) + 1;
      const upload = await sharp({
        create: { width: side, height: side, channels: 3, background: "#e0458b" },
      })
        .png()
        .toBuffer();

      expect(upload.length).toBeLessThan(MAX_IMAGE_UPLOAD_BYTES);

      await postPhoto(owner).attach("file", upload, "huge-pixels.png").expect(400);
    });
  });

  describe("POST /images/stamp-pictures", () => {
    it.each([
      { format: "png", width: PICTURE_WIDTH - 1, height: PICTURE_HEIGHT + 1 },
      { format: "webp", width: PICTURE_WIDTH, height: PICTURE_HEIGHT },
    ] as const)(
      "stores a $format upload as a full picture and a thumbnail at exact sizes",
      async ({ format, width, height }) => {
        const upload = await createStampPicture(format, width, height);

        const response = await postStampPicture(owner)
          .attach("file", upload, `stamp.${format}`)
          .expect(201);
        const picture = response.body as UploadedStampPicture;
        const row = await getImageRow(picture.id);
        const full = getStoredFile(row.storageKey);
        const thumbnail = getStoredFile(row.thumbnailStorageKey);

        expect(Object.keys(picture)).toEqual(["id"]);

        expect(row).toMatchObject({
          userId: owner.id,
          kind: "stamp_picture",
          storageKey: `users/${owner.id}/${picture.id}.webp`,
          thumbnailStorageKey: `users/${owner.id}/${picture.id}-thumbnail.webp`,
          width: PICTURE_WIDTH,
          height: PICTURE_HEIGHT,
        });

        expect(full.contentType).toBe("image/webp");
        expect(await sharp(full.body).metadata()).toMatchObject({
          format: "webp",
          width: PICTURE_WIDTH,
          height: PICTURE_HEIGHT,
          hasAlpha: true,
        });

        expect(thumbnail.contentType).toBe("image/webp");
        expect(await sharp(thumbnail.body).metadata()).toMatchObject({
          format: "webp",
          width: STAMP_THUMBNAIL_WIDTH,
          height: STAMP_THUMBNAIL_HEIGHT,
          hasAlpha: true,
        });
      },
    );

    it.each([
      { name: "JPEG", path: SIDEWAYS_JPEG },
      { name: "HEIC", path: HEIC_PHOTO },
    ])("rejects $name", async ({ path }) => {
      await postStampPicture(owner).attach("file", path).expect(415);
    });

    it("rejects a file that isn't an image", async () => {
      await postStampPicture(owner).attach("file", TEXT_FILE).expect(400);
    });

    it("rejects a picture with more pixels than the limit", async () => {
      const upload = await createStampPicture(
        "png",
        PICTURE_WIDTH * 2,
        MAX_STAMP_PICTURE_PIXELS / (PICTURE_WIDTH * 2) + 1,
      );

      await postStampPicture(owner).attach("file", upload, "stamp.png").expect(400);
    });
  });
});
