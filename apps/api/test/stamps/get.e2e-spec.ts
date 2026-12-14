import type { NestExpressApplication } from "@nestjs/platform-express";
import { apiErrorSchema, stampSchema, type Fragrance } from "@scend/contracts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestApp } from "../support/create-test-app.ts";
import {
  createDesign,
  createStampRequest,
  findSharedFragrance,
  postStamp,
} from "../support/test-stamps.ts";
import { signUpTestUser, type TestUser } from "../support/test-users.ts";

const MISSING_ID = "00000000-0000-4000-8000-000000000000";

describe("getting a stamp", () => {
  let app: NestExpressApplication;
  let sharedFragrance: Fragrance;

  async function createStamp(user: TestUser) {
    const response = await postStamp(
      user,
      await createStampRequest(user, sharedFragrance, { photos: 2 }),
    );

    return stampSchema.parse(response.body);
  }

  beforeAll(async () => {
    app = await createTestApp();
    sharedFragrance = await findSharedFragrance(app, await signUpTestUser(app));
  });

  afterAll(async () => {
    await app.close();
  });

  it("answers with your stamp, the same as in your list", async () => {
    const user = await signUpTestUser(app);
    const stamp = await createStamp(user);

    const response = await user.agent.get(`/stamps/${stamp.id}`).expect(200);

    expect(stampSchema.parse(response.body)).toEqual(stamp);
  });

  it("saves a stamp's images with their places and z-indexes, in the order sent", async () => {
    const user = await signUpTestUser(app);
    const request = await createStampRequest(user, sharedFragrance, { photos: 3 });
    const photoImageIds = request.artwork.photoImageIds.toSorted().toReversed();
    const photoPlacements = [
      { x: 100, y: 120, rotation: 0, scaleX: 1, scaleY: 1, zIndex: 2 },
      { x: 210, y: 300, rotation: 15, scaleX: 0.6, scaleY: 0.6, zIndex: 0 },
      { x: 320, y: 480, rotation: -30, scaleX: 2, scaleY: 2, zIndex: 1 },
    ];
    const posted = await postStamp(user, {
      ...request,
      artwork: {
        ...request.artwork,
        design: { ...createDesign(), photoPlacements },
        photoImageIds,
      },
    }).expect(201);

    const response = await user.agent.get(`/stamps/${stampSchema.parse(posted.body).id}`);
    const stamp = stampSchema.parse(response.body);

    expect(stamp.design.photoPlacements).toEqual(photoPlacements);
    expect(stamp.photos.map((photo) => photo.id)).toEqual(photoImageIds);
  });

  it.each([
    { case: "someone else's stamp", status: 404, code: "STAMP_NOT_FOUND", stampOf: "other" },
    { case: "a missing stamp", status: 404, code: "STAMP_NOT_FOUND", stampOf: "missing" },
    { case: "an id that isn't a UUID", status: 400, code: "INVALID_REQUEST", stampOf: "malformed" },
  ] as const)("answers $status to $case", async ({ status, code, stampOf }) => {
    const user = await signUpTestUser(app);
    const othersStamp = await createStamp(await signUpTestUser(app));
    const ids = { other: othersStamp.id, missing: MISSING_ID, malformed: "not-a-uuid" };

    const response = await user.agent.get(`/stamps/${ids[stampOf]}`).expect(status);

    expect(apiErrorSchema.parse(response.body).code).toBe(code);
  });
});
