import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import type { NestExpressApplication } from "@nestjs/platform-express";
import {
  apiErrorSchema,
  DAILY_CUTOUT_LIMIT,
  MAX_IMAGE_UPLOAD_BYTES,
  MAX_PHOTO_SIDE,
  uploadedPhotoSchema,
} from "@scend/contracts";
import { eq } from "drizzle-orm";
import { Client } from "pg";
import sharp from "sharp";
import type { Test } from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { BackgroundRemovalResult } from "../../src/background-removal/index.ts";
import { DatabaseService } from "../../src/database/index.ts";
import { cutoutUsage, images } from "../../src/images/index.ts";
import { createTestApp } from "../support/create-test-app.ts";
import { FakeBackgroundRemover } from "../support/fake-background-remover.ts";
import { FakeStorage } from "../support/fake-storage.ts";
import { TEST_DATABASE_URL, WEB_ORIGIN } from "../support/test-environment.ts";
import { signUpTestUser, type TestUser } from "../support/test-users.ts";

type CutoutShape = {
  width: number;
  height: number;
  subjectWidth?: number;
  subjectHeight?: number;
};

type RemovalFailure = Exclude<BackgroundRemovalResult["status"], "removed">;

type UploadOptions = {
  removeBackground: string;
};

const HOUR_MS = 60 * 60 * 1000;
const SIMULTANEOUS_UPLOADS = 5;
const BLOCKED_CHECK_INTERVAL_MS = 10;
const MAX_PHOTO_PIXELS = 64_000_000;
const TEST_PHOTO_WIDTH = 400;
const TEST_PHOTO_HEIGHT = 600;
const SUBJECT_COLOR = { r: 196, g: 120, b: 72 };
const TRANSPARENT = { r: 0, g: 0, b: 0, alpha: 0 };

function getFixturePath(name: string) {
  return fileURLToPath(new URL(`../fixtures/${name}`, import.meta.url));
}

const SIDEWAYS_JPEG = getFixturePath("photo-sideways-with-gps.jpg");
const HEIC_PHOTO = getFixturePath("photo.heic");
const TEXT_FILE = getFixturePath("not-an-image.jpg");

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
}: CutoutShape) {
  return sharp({ create: { width, height, channels: 4, background: TRANSPARENT } })
    .composite([
      {
        input: {
          create: {
            width: subjectWidth,
            height: subjectHeight,
            channels: 4,
            background: { ...SUBJECT_COLOR, alpha: 1 },
          },
        },
        gravity: "centre",
      },
    ])
    .webp()
    .toBuffer();
}

function wait(milliseconds: number) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function waitForBlockedQueries(client: Client, count: number) {
  for (;;) {
    const result = await client.query<{ blocked: number }>(
      `with recursive blocked (pid) as (
         select pid from pg_locks where not granted and pg_backend_pid() = any(pg_blocking_pids(pid))
         union
         select waiting.pid from pg_locks waiting
         join blocked on blocked.pid = any(pg_blocking_pids(waiting.pid))
         where not waiting.granted
       )
       select count(*)::int as blocked from blocked`,
    );

    if (result.rows[0]?.blocked === count) {
      return;
    }

    await wait(BLOCKED_CHECK_INTERVAL_MS);
  }
}

function createGif() {
  return sharp({ create: { width: 10, height: 10, channels: 3, background: SUBJECT_COLOR } })
    .gif()
    .toBuffer();
}

function createPhotoWithTooManyPixels() {
  const side = Math.ceil(Math.sqrt(MAX_PHOTO_PIXELS)) + 1;

  return sharp({ create: { width: side, height: side, channels: 3, background: SUBJECT_COLOR } })
    .png()
    .toBuffer();
}

describe("uploading a photo", () => {
  let app: NestExpressApplication;
  let storage: FakeStorage;
  let backgroundRemover: FakeBackgroundRemover;
  let user: TestUser;
  let testPhoto: Buffer;

  function postPhoto(
    uploader: TestUser,
    { removeBackground }: UploadOptions = { removeBackground: "true" },
  ) {
    return uploader.agent
      .post("/images/photos")
      .set("Origin", WEB_ORIGIN)
      .field("removeBackground", removeBackground);
  }

  function postTestPhoto(uploader: TestUser, options?: UploadOptions) {
    return postPhoto(uploader, options).attach("file", testPhoto, "bottle.jpg");
  }

  async function respondWithCutout(shape: CutoutShape, uncertaintyScore: number | null = 0) {
    backgroundRemover.respondWith({
      status: "removed",
      cutout: await createCutout(shape),
      uncertaintyScore,
    });
  }

  async function logCutouts(uploader: TestUser, count: number, createdAt: Date) {
    await app
      .get(DatabaseService)
      .db.insert(cutoutUsage)
      .values(Array.from({ length: count }, () => ({ userId: uploader.id, createdAt })));
  }

  function countCutouts(uploader: TestUser) {
    return app.get(DatabaseService).db.$count(cutoutUsage, eq(cutoutUsage.userId, uploader.id));
  }

  function countImages(uploader: TestUser) {
    return app.get(DatabaseService).db.$count(images, eq(images.userId, uploader.id));
  }

  function countSentPhotos() {
    return backgroundRemover.receivedPhotos.length;
  }

  beforeAll(async () => {
    storage = new FakeStorage();
    backgroundRemover = new FakeBackgroundRemover();
    app = await createTestApp({ storage, backgroundRemover });
    testPhoto = await createTestPhoto();
  });

  beforeEach(async () => {
    user = await signUpTestUser(app);
  });

  afterAll(async () => {
    await app.close();
  });

  it("stores only the cutout, as WebP with its transparency, and answers with a link to it", async () => {
    await respondWithCutout({ width: 240, height: 360, subjectWidth: 200, subjectHeight: 300 });

    const response = await postTestPhoto(user).expect(201);
    const photo = uploadedPhotoSchema.parse(response.body);
    const key = `users/${user.id}/${photo.id}.webp`;
    const file = storage.files.get(key);

    expect(photo).toEqual({
      id: photo.id,
      url: await storage.createSignedReadUrl(key),
      width: 240,
      height: 360,
      warning: null,
    });
    expect([...storage.files.keys()].filter((storedKey) => storedKey.includes(user.id))).toEqual([
      key,
    ]);
    expect(file?.contentType).toBe("image/webp");
    expect(await sharp(file?.body).metadata()).toMatchObject({
      format: "webp",
      width: 240,
      height: 360,
      hasAlpha: true,
    });
    expect(await countImages(user)).toBe(1);
    expect(await countCutouts(user)).toBe(1);
  });

  it("keeps the background without calling Photoroom when removeBackground is false", async () => {
    const sentBefore = countSentPhotos();

    const response = await postTestPhoto(user, { removeBackground: "false" }).expect(201);
    const photo = uploadedPhotoSchema.parse(response.body);
    const file = storage.files.get(`users/${user.id}/${photo.id}.webp`);

    expect(photo).toMatchObject({ width: 400, height: 600, warning: null });
    expect(file?.contentType).toBe("image/webp");
    expect(await sharp(file?.body).metadata()).toMatchObject({
      format: "webp",
      width: 400,
      height: 600,
      hasAlpha: false,
    });
    expect(countSentPhotos()).toBe(sentBefore);
    expect(await countCutouts(user)).toBe(0);
  });

  it.each([
    { case: "missing", send: (request: Test) => request },
    {
      case: "not true or false",
      send: (request: Test) => request.field("removeBackground", "yes"),
    },
  ])("answers 400 when removeBackground is $case", async ({ send }) => {
    const sentBefore = countSentPhotos();
    const request = user.agent.post("/images/photos").set("Origin", WEB_ORIGIN);

    const response = await send(request).attach("file", testPhoto, "bottle.jpg").expect(400);

    expect(apiErrorSchema.parse(response.body).code).toBe("INVALID_REQUEST");
    expect(countSentPhotos()).toBe(sentBefore);
    expect(await countImages(user)).toBe(0);
  });

  it("sends Photoroom the prepared photo, upright and without hidden data, not the upload", async () => {
    await postPhoto(user).attach("file", SIDEWAYS_JPEG).expect(201);

    const sent = backgroundRemover.receivedPhotos.at(-1);
    const metadata = await sharp(sent?.data).metadata();

    expect(metadata).toMatchObject({ format: "jpeg", height: MAX_PHOTO_SIDE });
    expect(metadata.width).toBeLessThan(metadata.height);
    expect(metadata.exif).toBeUndefined();
  });

  it("measures how much was kept against the photo sent to Photoroom, not the cropped cutout", async () => {
    await respondWithCutout({ width: 40, height: 59 });

    const response = await postTestPhoto(user).expect(201);

    expect(uploadedPhotoSchema.parse(response.body).warning).toBe("nearly_empty");
  });

  it.each([
    {
      case: "a file that isn't an image",
      status: 400,
      code: "UNREADABLE_IMAGE",
      message: "The file isn't a readable image",
      createUpload: () => readFile(TEXT_FILE),
    },
    {
      case: "HEIC",
      status: 415,
      code: "HEIC_NOT_SUPPORTED",
      message: "HEIC photos aren't supported yet, please use JPEG or PNG",
      createUpload: () => readFile(HEIC_PHOTO),
    },
    {
      case: "a GIF",
      status: 415,
      code: "UNSUPPORTED_IMAGE_TYPE",
      message: "Only JPEG, PNG and WebP photos are supported",
      createUpload: createGif,
    },
    {
      case: "a small file that decodes into more pixels than the limit",
      status: 400,
      code: "TOO_MANY_PIXELS",
      message: "The photo has more than 64 megapixels",
      createUpload: createPhotoWithTooManyPixels,
    },
  ])(
    "answers $status to $case, without sending it to Photoroom or counting it",
    async ({ status, code, message, createUpload }) => {
      const sentBefore = countSentPhotos();

      const response = await postPhoto(user)
        .attach("file", await createUpload(), "photo")
        .expect(status);

      expect(apiErrorSchema.parse(response.body)).toEqual({ code, message });
      expect(countSentPhotos()).toBe(sentBefore);
      expect(await countCutouts(user)).toBe(0);
    },
  );

  it("answers 413 to a file over 15 MB, without sending it to Photoroom", async () => {
    const sentBefore = countSentPhotos();

    const response = await postPhoto(user)
      .attach("file", Buffer.alloc(MAX_IMAGE_UPLOAD_BYTES + 1), "huge.jpg")
      .expect(413);

    expect(apiErrorSchema.parse(response.body).code).toBe("TOO_LARGE");
    expect(countSentPhotos()).toBe(sentBefore);
  });

  it("refuses form fields other than removeBackground, so a request can't fill the server's memory with them", async () => {
    const sentBefore = countSentPhotos();

    const response = await postTestPhoto(user).field("note", "x").expect(400);

    expect(apiErrorSchema.parse(response.body).code).toBe("INVALID_REQUEST");
    expect(countSentPhotos()).toBe(sentBefore);
  });

  it.each<{ failure: RemovalFailure; status: number; code: string; message: string }>([
    {
      failure: "too_slow",
      status: 504,
      code: "BACKGROUND_REMOVAL_TOO_SLOW",
      message: "Removing the background took too long. Please try again.",
    },
    {
      failure: "unavailable",
      status: 502,
      code: "BACKGROUND_REMOVAL_UNAVAILABLE",
      message: "Removing the background isn't working right now. Please try again in a moment.",
    },
    {
      failure: "rejected",
      status: 400,
      code: "CANNOT_CUT_OUT",
      message: "This photo can't be cut out. Please try another one.",
    },
  ])(
    "answers $status when Photoroom is $failure, storing nothing and giving the daily slot back",
    async ({ failure, status, code, message }) => {
      const filesBefore = storage.files.size;
      backgroundRemover.respondWith({ status: failure });

      const response = await postTestPhoto(user).expect(status);

      expect(apiErrorSchema.parse(response.body)).toEqual({ code, message });
      expect(storage.files.size).toBe(filesBefore);
      expect(await countImages(user)).toBe(0);
      expect(await countCutouts(user)).toBe(0);
    },
  );

  describe("the daily limit", () => {
    it("allows the 20th cutout in 24 hours and refuses the 21st before calling Photoroom", async () => {
      await logCutouts(user, DAILY_CUTOUT_LIMIT - 1, new Date());

      await postTestPhoto(user).expect(201);
      const sentBefore = countSentPhotos();
      const response = await postTestPhoto(user).expect(429);

      expect(apiErrorSchema.parse(response.body)).toEqual({
        code: "DAILY_LIMIT_REACHED",
        message: "You've reached today's limit of 20 cutouts. Please try again tomorrow.",
      });
      expect(countSentPhotos()).toBe(sentBefore);
      expect(await countCutouts(user)).toBe(DAILY_CUTOUT_LIMIT);
    });

    it("doesn't count a photo with its background kept toward the daily limit", async () => {
      await logCutouts(user, DAILY_CUTOUT_LIMIT, new Date());

      await postTestPhoto(user, { removeBackground: "false" }).expect(201);

      expect(await countCutouts(user)).toBe(DAILY_CUTOUT_LIMIT);
    });

    it.each([
      { hoursAgo: 23, status: 429 },
      { hoursAgo: 25, status: 201 },
    ])(
      "answers $status when the last 20 cutouts were made $hoursAgo hours ago",
      async ({ hoursAgo, status }) => {
        await logCutouts(user, DAILY_CUTOUT_LIMIT, new Date(Date.now() - hoursAgo * HOUR_MS));

        const response = await postTestPhoto(user);

        expect(response.status).toBe(status);
      },
    );

    it("lets only one of several simultaneous uploads take the last slot", async () => {
      await logCutouts(user, DAILY_CUTOUT_LIMIT - 1, new Date());
      const sentBefore = countSentPhotos();
      const client = new Client({ connectionString: TEST_DATABASE_URL });
      await client.connect();

      // Saving a usage row checks its user row, so locking it holds every upload after its limit check.
      await client.query("begin");
      await client.query("select 1 from users where id = $1 for update", [user.id]);
      const uploads = Promise.all(
        Array.from({ length: SIMULTANEOUS_UPLOADS }, () => postTestPhoto(user)),
      );
      await waitForBlockedQueries(client, SIMULTANEOUS_UPLOADS);
      await client.query("commit");
      await client.end();

      const statuses = (await uploads).map((response) => response.status).sort();

      expect(statuses).toEqual([201, ...Array<number>(SIMULTANEOUS_UPLOADS - 1).fill(429)]);
      expect(countSentPhotos()).toBe(sentBefore + 1);
      expect(await countCutouts(user)).toBe(DAILY_CUTOUT_LIMIT);
    });
  });
});
