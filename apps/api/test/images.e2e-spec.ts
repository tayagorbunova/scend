import { fileURLToPath } from "node:url";
import type { NestExpressApplication } from "@nestjs/platform-express";
import {
  MAX_IMAGE_UPLOAD_BYTES,
  STAMP_EXPORT_SCALE,
  STAMP_HEIGHT,
  STAMP_THUMBNAIL_HEIGHT,
  STAMP_THUMBNAIL_WIDTH,
  STAMP_WIDTH,
  type Stamp,
  type StampDesign,
  type UploadedPhoto,
  type UploadedStampPicture,
} from "@scend/contracts";
import { eq } from "drizzle-orm";
import sharp from "sharp";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { AuthService } from "../src/auth/auth.service.ts";
import type { BackgroundRemovalResult } from "../src/background-removal/background-remover.ts";
import { DatabaseService } from "../src/db/database.service.ts";
import { cutoutUsage, images } from "../src/db/schema/index.ts";
import { createTestApp } from "./create-test-app.ts";
import { FakeBackgroundRemover } from "./fake-background-remover.ts";
import { FakeStorage } from "./fake-storage.ts";
import { ensureSharedFragrance } from "./test-fragrances.ts";
import { signUpTestUser, type TestUser } from "./test-users.ts";

type ImageRow = typeof images.$inferSelect;

type CutoutShape = {
  width: number;
  height: number;
  subjectWidth?: number;
  subjectHeight?: number;
  subjectOpacity?: number;
};

type HintCase = {
  case: string;
  cutout: CutoutShape;
  uncertaintyScore: number | null;
  warning: string | null;
};

type FailureCase = {
  failure: Exclude<BackgroundRemovalResult["status"], "removed">;
  status: number;
  message: string;
};

const MAX_PHOTO_SIZE = 2048;
const MAX_PHOTO_PIXELS = 64_000_000;
const DAILY_CUTOUT_LIMIT = 20;
const HOUR_MS = 60 * 60 * 1000;
const TEST_PHOTO_WIDTH = 400;
const TEST_PHOTO_HEIGHT = 600;
const SUBJECT_COLOR = { r: 196, g: 120, b: 72 };
const TRANSPARENT = { r: 0, g: 0, b: 0, alpha: 0 };
const HEIC_MESSAGE = "HEIC photos aren't supported yet, please use JPEG or PNG";
const CANNOT_CUT_OUT_MESSAGE = "This photo can't be cut out. Please try another one.";
const DAILY_LIMIT_MESSAGE = `You've reached today's limit of ${DAILY_CUTOUT_LIMIT} photos. Please try again tomorrow.`;
const UNAVAILABLE_MESSAGE =
  "Removing the background isn't working right now. Please try again in a moment.";
const TOO_SLOW_MESSAGE = "Removing the background took too long. Please try again.";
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

function createTestPhoto() {
  return sharp({
    create: {
      width: TEST_PHOTO_WIDTH,
      height: TEST_PHOTO_HEIGHT,
      channels: 3,
      background: SUBJECT_COLOR,
    },
  })
    .jpeg()
    .toBuffer();
}

function createCutout({
  width,
  height,
  subjectWidth = width,
  subjectHeight = height,
  subjectOpacity = 1,
}: CutoutShape) {
  return sharp({ create: { width, height, channels: 4, background: TRANSPARENT } })
    .composite([
      {
        input: {
          create: {
            width: subjectWidth,
            height: subjectHeight,
            channels: 4,
            background: { ...SUBJECT_COLOR, alpha: subjectOpacity },
          },
        },
        gravity: "centre",
      },
    ])
    .webp()
    .toBuffer();
}

describe("images", () => {
  let app: NestExpressApplication;
  let storage: FakeStorage;
  let backgroundRemover: FakeBackgroundRemover;
  let webOrigin: string;
  let owner: TestUser;
  let testPhoto: Buffer;

  function postPhoto(user: TestUser) {
    return user.agent.post("/images/photos").set("Origin", webOrigin);
  }

  function postTestPhoto(user: TestUser) {
    return postPhoto(user).attach("file", testPhoto, "bottle.jpg");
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

  function getLastSentPhoto() {
    const photo = backgroundRemover.receivedPhotos.at(-1);

    if (!photo) {
      throw new Error("Nothing was sent to Photoroom");
    }

    return photo;
  }

  async function respondWithCutout(shape: CutoutShape, uncertaintyScore: number | null = 0) {
    backgroundRemover.respondWith({
      status: "removed",
      cutout: await createCutout(shape),
      uncertaintyScore,
    });
  }

  async function logCutouts(user: TestUser, count: number, createdAt: Date) {
    await app
      .get(DatabaseService)
      .db.insert(cutoutUsage)
      .values(Array.from({ length: count }, () => ({ userId: user.id, createdAt })));
  }

  function countCutouts(user: TestUser) {
    return app.get(DatabaseService).db.$count(cutoutUsage, eq(cutoutUsage.userId, user.id));
  }

  function countImages(user: TestUser) {
    return app.get(DatabaseService).db.$count(images, eq(images.userId, user.id));
  }

  async function createStampWithPhoto(user: TestUser, photo: UploadedPhoto) {
    const fragrance = await ensureSharedFragrance(app, {
      brandName: "Jo Malone London",
      name: "Lime Basil & Mandarin",
      concentration: "eau_de_cologne",
    });
    const pictureUpload = await createStampPicture("png", PICTURE_WIDTH, PICTURE_HEIGHT);
    const pictureResponse = await postStampPicture(user)
      .attach("file", pictureUpload, "stamp.png")
      .expect(201);
    const design: StampDesign = {
      backgroundColor: "#e0458b",
      noise: 0,
      image: { imageId: photo.id, x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 },
      texts: [],
    };

    const response = await user.agent
      .post("/stamps")
      .set("Origin", webOrigin)
      .send({
        fragranceId: fragrance.id,
        status: "saved",
        design,
        pictureImageId: (pictureResponse.body as UploadedStampPicture).id,
      })
      .expect(201);

    return response.body as Stamp;
  }

  beforeAll(async () => {
    storage = new FakeStorage();
    backgroundRemover = new FakeBackgroundRemover();
    app = await createTestApp(storage, backgroundRemover);
    webOrigin = app.get(AuthService).config.webOrigin;

    owner = await signUpTestUser(app);
    testPhoto = await createTestPhoto();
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

    it("sends Photoroom a sideways photo upright, within the size limit, without hidden data", async () => {
      const original = await sharp(SIDEWAYS_JPEG).metadata();

      expect(original).toMatchObject({ width: 3000, height: 2000, orientation: 6 });
      expect(original.exif).toBeDefined();

      await postPhoto(owner).attach("file", SIDEWAYS_JPEG).expect(201);
      const sent = getLastSentPhoto();
      const metadata = await sharp(sent.data).metadata();

      expect(sent.type).toBe("image/jpeg");
      expect(metadata).toMatchObject({ format: "jpeg", height: MAX_PHOTO_SIZE });
      expect(metadata.width).toBeLessThan(metadata.height);
      expect(metadata.orientation).toBeUndefined();
      expect(metadata.exif).toBeUndefined();
      expect(metadata.xmp).toBeUndefined();
      expect(metadata.iptc).toBeUndefined();
      expect(metadata.icc).toBeUndefined();
    });

    it("sends a PNG with transparency as PNG, without enlarging it", async () => {
      await postPhoto(owner).attach("file", TRANSPARENT_PNG).expect(201);
      const sent = getLastSentPhoto();
      const { channels } = await sharp(sent.data).stats();

      expect(sent.type).toBe("image/png");
      expect(await sharp(sent.data).metadata()).toMatchObject({
        format: "png",
        width: 400,
        height: 300,
        hasAlpha: true,
      });
      expect(channels[3].min).toBe(0);
    });

    it("stores only the cutout, as WebP with its transparency", async () => {
      await respondWithCutout({ width: 240, height: 360, subjectWidth: 200, subjectHeight: 300 });
      const keysBefore = new Set(storage.files.keys());

      const response = await postTestPhoto(owner).expect(201);
      const row = await getImageRow((response.body as UploadedPhoto).id);
      const newKeys = [...storage.files.keys()].filter((key) => !keysBefore.has(key));
      const file = getStoredFile(row.storageKey);
      const stored = sharp(file.body);
      const { channels } = await stored.stats();

      expect(response.body).toEqual({
        id: row.id,
        url: await storage.createSignedReadUrl(row.storageKey),
        width: 240,
        height: 360,
        warning: null,
      });

      expect(row).toMatchObject({
        userId: owner.id,
        kind: "photo",
        storageKey: `users/${owner.id}/${row.id}.webp`,
        thumbnailStorageKey: null,
        width: 240,
        height: 360,
      });

      expect(newKeys).toEqual([row.storageKey]);
      expect(file.contentType).toBe("image/webp");
      expect(await stored.metadata()).toMatchObject({
        format: "webp",
        width: 240,
        height: 360,
        hasAlpha: true,
      });
      expect(channels[3]).toMatchObject({ min: 0, max: 255 });
    });

    it("adds each cutout to the usage log", async () => {
      const cutoutsBefore = await countCutouts(owner);

      await postTestPhoto(owner).expect(201);

      expect(await countCutouts(owner)).toBe(cutoutsBefore + 1);
    });

    it("rejects a file that isn't an image, without sending it to Photoroom", async () => {
      const sentBefore = backgroundRemover.receivedPhotos.length;

      await postPhoto(owner).attach("file", TEXT_FILE).expect(400);

      expect(backgroundRemover.receivedPhotos).toHaveLength(sentBefore);
    });

    it("rejects HEIC photos with a clear message, without sending them to Photoroom", async () => {
      const sentBefore = backgroundRemover.receivedPhotos.length;

      const response = await postPhoto(owner).attach("file", HEIC_PHOTO).expect(415);

      expect((response.body as { message: string }).message).toBe(HEIC_MESSAGE);
      expect(backgroundRemover.receivedPhotos).toHaveLength(sentBefore);
    });

    it("rejects files over the upload limit, without sending them to Photoroom", async () => {
      const sentBefore = backgroundRemover.receivedPhotos.length;

      await postPhoto(owner)
        .attach("file", Buffer.alloc(MAX_IMAGE_UPLOAD_BYTES + 1), "huge.jpg")
        .expect(413);

      expect(backgroundRemover.receivedPhotos).toHaveLength(sentBefore);
    });

    it("rejects a small file that decodes into more pixels than the limit, without sending it to Photoroom", async () => {
      const sentBefore = backgroundRemover.receivedPhotos.length;
      const side = Math.sqrt(MAX_PHOTO_PIXELS) + 1;
      const upload = await sharp({
        create: { width: side, height: side, channels: 3, background: "#e0458b" },
      })
        .png()
        .toBuffer();

      expect(upload.length).toBeLessThan(MAX_IMAGE_UPLOAD_BYTES);

      await postPhoto(owner).attach("file", upload, "huge-pixels.png").expect(400);

      expect(backgroundRemover.receivedPhotos).toHaveLength(sentBefore);
    });

    describe("hints", () => {
      let user: TestUser;

      beforeEach(async () => {
        user = await signUpTestUser(app);
      });

      it.each<HintCase>([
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
          case: "an uncertainty score of 0.69",
          cutout: { width: 200, height: 300 },
          uncertaintyScore: 0.69,
          warning: null,
        },
        {
          case: "an uncertainty score of 0.7",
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
          case: "a cutout that is less than half opaque",
          cutout: { width: 400, height: 600, subjectOpacity: 0.4 },
          uncertaintyScore: 0,
          warning: "nearly_empty",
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
        await respondWithCutout(cutout, uncertaintyScore);

        const response = await postTestPhoto(user).expect(201);

        expect(response.body).toMatchObject({ warning });
      });
    });

    describe("failures", () => {
      it.each<FailureCase>([
        { failure: "too_slow", status: 504, message: TOO_SLOW_MESSAGE },
        { failure: "unavailable", status: 502, message: UNAVAILABLE_MESSAGE },
        { failure: "rejected", status: 400, message: CANNOT_CUT_OUT_MESSAGE },
      ])(
        "answers $status without storing or counting anything when Photoroom is $failure",
        async ({ failure, status, message }) => {
          const filesBefore = storage.files.size;
          const imagesBefore = await countImages(owner);
          const cutoutsBefore = await countCutouts(owner);
          backgroundRemover.respondWith({ status: failure });

          const response = await postTestPhoto(owner).expect(status);

          expect((response.body as { message: string }).message).toBe(message);
          expect(storage.files.size).toBe(filesBefore);
          expect(await countImages(owner)).toBe(imagesBefore);
          expect(await countCutouts(owner)).toBe(cutoutsBefore);
        },
      );
    });

    describe("the daily limit", () => {
      let user: TestUser;

      beforeEach(async () => {
        user = await signUpTestUser(app);
      });

      it("allows the 20th cutout in 24 hours and refuses the 21st before Photoroom", async () => {
        await logCutouts(user, DAILY_CUTOUT_LIMIT - 1, new Date());

        await postTestPhoto(user).expect(201);
        const sentBefore = backgroundRemover.receivedPhotos.length;

        const response = await postTestPhoto(user).expect(429);

        expect((response.body as { message: string }).message).toBe(DAILY_LIMIT_MESSAGE);
        expect(backgroundRemover.receivedPhotos).toHaveLength(sentBefore);
        expect(await countCutouts(user)).toBe(DAILY_CUTOUT_LIMIT);
      });

      it.each([
        { hoursAgo: 23, status: 429 },
        { hoursAgo: 25, status: 201 },
      ])(
        "answers $status when the last 20 cutouts were made $hoursAgo hours ago",
        async ({ hoursAgo, status }) => {
          await logCutouts(user, DAILY_CUTOUT_LIMIT, new Date(Date.now() - hoursAgo * HOUR_MS));

          await postTestPhoto(user).expect(status);
        },
      );

      it("keeps counting a cutout after its stamp is deleted", async () => {
        await logCutouts(user, DAILY_CUTOUT_LIMIT - 1, new Date());
        const response = await postTestPhoto(user).expect(201);
        const photo = response.body as UploadedPhoto;
        const stamp = await createStampWithPhoto(user, photo);

        await user.agent.delete(`/stamps/${stamp.id}`).set("Origin", webOrigin).expect(204);

        expect(await getImageRow(photo.id)).toBeUndefined();
        await postTestPhoto(user).expect(429);
      });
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
