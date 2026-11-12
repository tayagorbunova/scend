import type { NestExpressApplication } from "@nestjs/platform-express";
import {
  apiErrorSchema,
  DAILY_CUTOUT_LIMIT,
  stampListSchema,
  stampSchema,
  type Stamp,
} from "@scend/contracts";
import { eq } from "drizzle-orm";
import sharp from "sharp";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { DatabaseService } from "../../src/database/index.ts";
import { cutoutUsage, images } from "../../src/images/index.ts";
import { createTestApp } from "../support/create-test-app.ts";
import { FakeStorage } from "../support/fake-storage.ts";
import { WEB_ORIGIN } from "../support/test-environment.ts";
import { postDiaryEntry, uploadDiaryPhoto } from "../support/test-diary.ts";
import {
  createArtwork,
  createDesign,
  createStampRequest,
  deleteStamp,
  addOwnFragrance,
  patchStamp,
  postStamp,
} from "../support/test-stamps.ts";
import { signUpTestUser, type TestUser } from "../support/test-users.ts";
import { createWear, listAllWears, wearBody } from "../support/test-wears.ts";

const SIMULTANEOUS_REQUESTS = 10;
const MISSING_ID = "00000000-0000-4000-8000-000000000000";

describe("deleting a stamp", () => {
  let app: NestExpressApplication;
  let storage: FakeStorage;

  async function createStamp(user: TestUser, { withPhoto = false } = {}) {
    const request = await createStampRequest(user, await addOwnFragrance(user), { withPhoto });
    const response = await postStamp(user, request).expect(201);

    return stampSchema.parse(response.body);
  }

  function pictureImageIdOf(stamp: Stamp) {
    return /\/([^/]+)-thumbnail\.webp$/.exec(stamp.thumbnailUrl)?.[1];
  }

  async function listStamps(user: TestUser) {
    const response = await user.agent.get("/stamps").expect(200);

    return stampListSchema.parse(response.body).items;
  }

  function countImages(user: TestUser) {
    return app.get(DatabaseService).db.$count(images, eq(images.userId, user.id));
  }

  async function findImageIds(user: TestUser) {
    const rows = await app
      .get(DatabaseService)
      .db.select({ id: images.id })
      .from(images)
      .where(eq(images.userId, user.id));

    return rows.map((row) => row.id).sort();
  }

  function storedKeys(user: TestUser) {
    return [...storage.files.keys()].filter((key) => key.includes(user.id));
  }

  beforeAll(async () => {
    storage = new FakeStorage();
    app = await createTestApp({ storage });
  });

  afterAll(async () => {
    await app.close();
  });

  it("answers 204 with no body, after which the stamp is gone", async () => {
    const user = await signUpTestUser(app);
    const stamp = await createStamp(user);

    const response = await deleteStamp(user, stamp.id).expect(204);

    expect(response.text).toBe("");
    expect(await listStamps(user)).toEqual([]);
    await patchStamp(user, stamp.id, { status: "draft" }).expect(404);
  });

  it("deletes the rows and files of its picture, thumbnail and photo", async () => {
    const user = await signUpTestUser(app);
    const stamp = await createStamp(user, { withPhoto: true });

    await deleteStamp(user, stamp.id).expect(204);

    expect(await countImages(user)).toBe(0);
    expect(storedKeys(user)).toEqual([]);
  });

  it("deletes its diary entries and their photo files, because the diary belongs to the stamp", async () => {
    const user = await signUpTestUser(app);
    const stamp = await createStamp(user);
    const photo = await uploadDiaryPhoto(user);

    await postDiaryEntry(user, stamp.id, { text: "Lisbon", photoImageIds: [photo.id] }).expect(201);
    await postDiaryEntry(user, stamp.id, { text: "Office", photoImageIds: [] }).expect(201);

    await deleteStamp(user, stamp.id).expect(204);

    expect(await countImages(user)).toBe(0);
    expect(storedKeys(user)).toEqual([]);
  });

  it("removes it from layered wears and deletes wears that only had it", async () => {
    const user = await signUpTestUser(app);
    const stamp = await createStamp(user);
    const other = await createStamp(user);
    const solo = await createWear(user, wearBody([stamp.id]));
    const layered = await createWear(user, wearBody([stamp.id, other.id]));

    await deleteStamp(user, stamp.id).expect(204);

    const wears = await listAllWears(user);

    expect(wears.map((wear) => wear.id)).toEqual([layered.id]);
    expect(wears[0]?.stampIds).toEqual([other.id]);
    expect(wears.map((wear) => wear.id)).not.toContain(solo.id);
  });

  it.each([
    { case: "someone else's stamp", status: 404, code: "STAMP_NOT_FOUND", stampOf: "other" },
    { case: "a missing stamp", status: 404, code: "STAMP_NOT_FOUND", stampOf: "missing" },
    { case: "an id that isn't a UUID", status: 400, code: "INVALID_REQUEST", stampOf: "malformed" },
  ] as const)("answers $status to $case and deletes nothing", async ({ status, code, stampOf }) => {
    const user = await signUpTestUser(app);
    const owner = await signUpTestUser(app);
    const othersStamp = await createStamp(owner, { withPhoto: true });
    const ids = { other: othersStamp.id, missing: MISSING_ID, malformed: "not-a-uuid" };

    const response = await deleteStamp(user, ids[stampOf]).expect(status);

    expect(apiErrorSchema.parse(response.body).code).toBe(code);

    expect(await listStamps(owner)).toEqual([othersStamp]);
    expect(await countImages(owner)).toBe(2);
  });

  it("doesn't give back the daily cutout its photo used", async () => {
    const user = await signUpTestUser(app);
    await app
      .get(DatabaseService)
      .db.insert(cutoutUsage)
      .values(Array.from({ length: DAILY_CUTOUT_LIMIT - 1 }, () => ({ userId: user.id })));
    const stamp = await createStamp(user, { withPhoto: true });

    await deleteStamp(user, stamp.id).expect(204);
    const photo = await sharp({
      create: { width: 40, height: 60, channels: 3, background: "#e0458b" },
    })
      .jpeg()
      .toBuffer();
    const response = await user.agent
      .post("/images/photos")
      .set("Origin", WEB_ORIGIN)
      .field("removeBackground", "true")
      .attach("file", photo, "bottle.jpg");

    expect(response.status).toBe(429);
    expect(apiErrorSchema.parse(response.body).code).toBe("DAILY_LIMIT_REACHED");
  });

  it("answers 400, never 500, to creates that reuse pictures of stamps being deleted at the same moment", async () => {
    const user = await signUpTestUser(app);
    const stamps = await Promise.all(
      Array.from({ length: SIMULTANEOUS_REQUESTS }, () => createStamp(user)),
    );

    const responses = await Promise.all(
      stamps.flatMap((stamp) => [
        deleteStamp(user, stamp.id),
        postStamp(user, {
          fragranceId: stamp.fragrance.id,
          status: "saved",
          artwork: {
            design: createDesign(),
            pictureImageId: pictureImageIdOf(stamp),
            photoImageId: null,
          },
        }),
      ]),
    );
    const deletes = responses.filter((_response, index) => index % 2 === 0);
    const creates = responses.filter((_response, index) => index % 2 === 1);

    expect(deletes.map((response) => response.status)).toEqual(
      Array<number>(SIMULTANEOUS_REQUESTS).fill(204),
    );
    for (const create of creates) {
      expect(create.status).toBe(400);
      expect(["PICTURE_IN_USE", "PICTURE_UNAVAILABLE"]).toContain(
        apiErrorSchema.parse(create.body).code,
      );
    }
  });

  it("leaves none of the stamp's images behind when a save and a delete run at once", async () => {
    const user = await signUpTestUser(app);
    const stamp = await createStamp(user, { withPhoto: true });
    const artwork = await createArtwork(user, { withPhoto: true });

    const [saved, deleted] = await Promise.all([
      patchStamp(user, stamp.id, { artwork }),
      deleteStamp(user, stamp.id),
    ]);

    const unattachedUploads = [artwork.pictureImageId, artwork.photoImageId].sort();

    expect(deleted.status).toBe(204);
    expect([200, 404]).toContain(saved.status);
    expect(await findImageIds(user)).toEqual(saved.status === 404 ? unattachedUploads : []);
  });
});
