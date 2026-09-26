import { fileURLToPath } from "node:url";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { MAX_IMAGE_UPLOAD_BYTES, type UploadedPhoto } from "@scend/contracts";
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

const MAX_PHOTO_SIZE = 2048;
const HEIC_MESSAGE = "HEIC photos aren't supported yet, please use JPEG or PNG";

function getFixturePath(name: string) {
  return fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url));
}

const SIDEWAYS_JPEG = getFixturePath("photo-sideways-with-gps.jpg");
const TRANSPARENT_PNG = getFixturePath("photo-with-transparency.png");
const HEIC_PHOTO = getFixturePath("photo.heic");
const TEXT_FILE = getFixturePath("not-an-image.jpg");

describe("images", () => {
  let app: NestExpressApplication;
  let storage: FakeStorage;
  let webOrigin: string;
  let owner: TestUser;

  function postPhoto(user: TestUser) {
    return user.agent.post("/images/photos").set("Origin", webOrigin);
  }

  async function getStoredPhoto(id: UploadedPhoto["id"]) {
    const [row] = await app.get(DatabaseService).db.select().from(images).where(eq(images.id, id));
    const file = storage.files.get(row.storageKey);

    if (!file) {
      throw new Error(`Nothing stored under ${row.storageKey}`);
    }

    return { row, file };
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
      const { row, file } = await getStoredPhoto(photo.id);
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
      const { file } = await getStoredPhoto(photo.id);
      const stored = sharp(file.body);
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
  });
});
