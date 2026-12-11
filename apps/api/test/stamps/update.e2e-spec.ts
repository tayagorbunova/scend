import type { NestExpressApplication } from "@nestjs/platform-express";
import { apiErrorSchema, stampSchema, type Stamp } from "@scend/contracts";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { DatabaseService } from "../../src/database/database.service.ts";
import { images } from "../../src/images/images.schema.ts";
import { createTestApp } from "../support/create-test-app.ts";
import { FakeStorage } from "../support/fake-storage.ts";
import {
  createArtwork,
  createDesign,
  createStampRequest,
  addOwnFragrance,
  listAllStamps,
  patchStamp,
  PHOTO_PLACEMENT,
  postStamp,
  uploadStampPicture,
} from "../support/test-stamps.ts";
import { signUpTestUser, type TestUser } from "../support/test-users.ts";

const SIMULTANEOUS_REQUESTS = 10;
const MISSING_ID = "00000000-0000-4000-8000-000000000000";

describe("updating a stamp", () => {
  let app: NestExpressApplication;
  let storage: FakeStorage;

  async function createStamp(user: TestUser, { photos = 0, status = "saved" } = {}) {
    const request = await createStampRequest(user, await addOwnFragrance(user), { photos });
    const response = await postStamp(user, { ...request, status }).expect(201);

    return stampSchema.parse(response.body);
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
    return [...storage.files.keys()].filter((key) => key.includes(user.id)).sort();
  }

  function pictureImageIdOf(stamp: Stamp) {
    return /\/([^/]+)-thumbnail\.webp$/.exec(stamp.thumbnailUrl)?.[1];
  }

  beforeAll(async () => {
    storage = new FakeStorage();
    app = await createTestApp({ storage });
  });

  afterAll(async () => {
    await app.close();
  });

  it("saves a draft with new artwork, then moves it back to drafts by status alone", async () => {
    const user = await signUpTestUser(app);
    const draft = await createStamp(user, { status: "draft" });
    const artwork = await createArtwork(user);
    const design = { ...artwork.design, backgroundColor: "#123456" };

    const savedResponse = await patchStamp(user, draft.id, {
      status: "saved",
      artwork: { ...artwork, design },
    }).expect(200);
    const saved = stampSchema.parse(savedResponse.body);
    const backResponse = await patchStamp(user, draft.id, { status: "draft" }).expect(200);
    const back = stampSchema.parse(backResponse.body);

    expect(saved).toMatchObject({ id: draft.id, status: "saved", design });
    expect(pictureImageIdOf(saved)).toBe(artwork.pictureImageId);
    expect(back).toMatchObject({ status: "draft", design, thumbnailUrl: saved.thumbnailUrl });
  });

  it.each([
    { case: "an empty update", body: {} },
    {
      case: "artwork without a picture",
      body: { artwork: { design: createDesign(), photoImageIds: [] } },
    },
  ])("answers 400 to $case", async ({ body }) => {
    const user = await signUpTestUser(app);
    const stamp = await createStamp(user);

    const response = await patchStamp(user, stamp.id, body).expect(400);

    expect(apiErrorSchema.parse(response.body).code).toBe("INVALID_REQUEST");
  });

  it("answers 400 to new artwork with the stamp's current picture, which would show the old design", async () => {
    const user = await signUpTestUser(app);
    const stamp = await createStamp(user);

    const response = await patchStamp(user, stamp.id, {
      artwork: {
        design: createDesign(),
        pictureImageId: pictureImageIdOf(stamp),
        photoImageIds: [],
      },
    }).expect(400);

    expect(apiErrorSchema.parse(response.body).code).toBe("PICTURE_IN_USE");
  });

  it("answers 400 to someone else's picture", async () => {
    const user = await signUpTestUser(app);
    const stamp = await createStamp(user);
    const othersPicture = await uploadStampPicture(await signUpTestUser(app));

    const response = await patchStamp(user, stamp.id, {
      artwork: { design: createDesign(), pictureImageId: othersPicture, photoImageIds: [] },
    }).expect(400);

    expect(apiErrorSchema.parse(response.body).code).toBe("PICTURE_UNAVAILABLE");
  });

  it("answers 400 to an image another stamp uses", async () => {
    const user = await signUpTestUser(app);
    const withPhoto = await createStamp(user, { photos: 1 });
    const stamp = await createStamp(user);
    const artwork = await createArtwork(user, { photos: 1 });

    const response = await patchStamp(user, stamp.id, {
      artwork: { ...artwork, photoImageIds: [withPhoto.photos[0]?.id] },
    }).expect(400);

    expect(apiErrorSchema.parse(response.body).code).toBe("PHOTO_IN_USE");
  });

  it("answers 400 to a picture another of your stamps uses", async () => {
    const user = await signUpTestUser(app);
    const first = await createStamp(user);
    const stamp = await createStamp(user);

    const response = await patchStamp(user, stamp.id, {
      artwork: {
        design: createDesign(),
        pictureImageId: pictureImageIdOf(first),
        photoImageIds: [],
      },
    }).expect(400);

    expect(apiErrorSchema.parse(response.body).code).toBe("PICTURE_IN_USE");
  });

  it("answers 409 when a save sends back a photo that an earlier save removed", async () => {
    const user = await signUpTestUser(app);
    const stamp = await createStamp(user, { photos: 1 });
    const withoutPhoto = await createArtwork(user);
    const withOldPhoto = await createArtwork(user, { photos: 1 });
    await patchStamp(user, stamp.id, { artwork: withoutPhoto }).expect(200);

    const response = await patchStamp(user, stamp.id, {
      artwork: { ...withOldPhoto, photoImageIds: [stamp.photos[0]?.id] },
    }).expect(409);

    expect(apiErrorSchema.parse(response.body)).toEqual({
      code: "PHOTO_UNAVAILABLE",
      message: "This photo is no longer available",
    });
  });

  it("deletes the rows and files of the replaced picture and removed images, and keeps the rest", async () => {
    const user = await signUpTestUser(app);
    const stamp = await createStamp(user, { photos: 2 });
    const kept = stamp.photos[0]?.id;
    const artwork = await createArtwork(user, { photos: 1 });
    const added = artwork.photoImageIds[0];

    await patchStamp(user, stamp.id, {
      artwork: {
        ...artwork,
        design: createDesign([PHOTO_PLACEMENT, PHOTO_PLACEMENT]),
        photoImageIds: [kept, added],
      },
    }).expect(200);

    expect(await findImageIds(user)).toEqual([artwork.pictureImageId, kept, added].sort());
    expect(storedKeys(user)).toEqual(
      [
        `users/${user.id}/${kept}.webp`,
        `users/${user.id}/${added}.webp`,
        `users/${user.id}/${artwork.pictureImageId}-thumbnail.webp`,
        `users/${user.id}/${artwork.pictureImageId}.webp`,
      ].sort(),
    );
  });

  it("keeps the stamp's own images when only the design around them changes", async () => {
    const user = await signUpTestUser(app);
    const stamp = await createStamp(user, { photos: 2 });
    const artwork = await createArtwork(user);

    const response = await patchStamp(user, stamp.id, {
      artwork: {
        ...artwork,
        design: createDesign([PHOTO_PLACEMENT, PHOTO_PLACEMENT]),
        photoImageIds: [stamp.photos[0]?.id, stamp.photos[1]?.id],
      },
    }).expect(200);

    expect(stampSchema.parse(response.body).photos).toEqual(stamp.photos);
    expect(storedKeys(user)).toContain(`users/${user.id}/${stamp.photos[1]?.id}.webp`);
  });

  it.each([
    { case: "someone else's stamp", status: 404, code: "STAMP_NOT_FOUND", stampOf: "other" },
    { case: "a missing stamp", status: 404, code: "STAMP_NOT_FOUND", stampOf: "missing" },
    { case: "an id that isn't a UUID", status: 400, code: "INVALID_REQUEST", stampOf: "malformed" },
  ] as const)("answers $status to $case and changes nothing", async ({ status, code, stampOf }) => {
    const user = await signUpTestUser(app);
    const owner = await signUpTestUser(app);
    const othersStamp = await createStamp(owner);
    const ids = { other: othersStamp.id, missing: MISSING_ID, malformed: "not-a-uuid" };

    const response = await patchStamp(user, ids[stampOf], { status: "draft" }).expect(status);

    expect(apiErrorSchema.parse(response.body).code).toBe(code);

    expect(await listAllStamps(owner)).toEqual([othersStamp]);
  });

  it("answers 400, never 500, to creates that reuse pictures their stamps' saves are replacing at the same moment", async () => {
    const user = await signUpTestUser(app);
    const stamps = await Promise.all(
      Array.from({ length: SIMULTANEOUS_REQUESTS }, () => createStamp(user)),
    );
    const artworks = await Promise.all(stamps.map(() => createArtwork(user)));

    const responses = await Promise.all(
      stamps.flatMap((stamp, index) => [
        patchStamp(user, stamp.id, { artwork: artworks[index] }),
        postStamp(user, {
          fragranceId: stamp.fragrance.id,
          status: "saved",
          artwork: {
            design: createDesign(),
            pictureImageId: pictureImageIdOf(stamp),
            photoImageIds: [],
          },
        }),
      ]),
    );
    const saves = responses.filter((_response, index) => index % 2 === 0);
    const creates = responses.filter((_response, index) => index % 2 === 1);

    expect(saves.map((response) => response.status)).toEqual(
      Array<number>(SIMULTANEOUS_REQUESTS).fill(200),
    );
    for (const create of creates) {
      expect(create.status).toBe(400);
      expect(["PICTURE_IN_USE", "PICTURE_UNAVAILABLE"]).toContain(
        apiErrorSchema.parse(create.body).code,
      );
    }
  });

  it("leaves no orphaned pictures when several saves of one stamp run at once", async () => {
    const user = await signUpTestUser(app);
    const stamp = await createStamp(user);
    const artworks = await Promise.all(
      Array.from({ length: SIMULTANEOUS_REQUESTS }, () => createArtwork(user)),
    );

    const responses = await Promise.all(
      artworks.map((artwork) => patchStamp(user, stamp.id, { artwork })),
    );
    const items = await listAllStamps(user);

    expect(responses.map((response) => response.status)).toEqual(
      Array<number>(SIMULTANEOUS_REQUESTS).fill(200),
    );
    expect(await findImageIds(user)).toEqual(items.map(pictureImageIdOf));
  });
});
