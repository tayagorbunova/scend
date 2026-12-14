import type { NestExpressApplication } from "@nestjs/platform-express";
import {
  addFragranceResultSchema,
  apiErrorSchema,
  MAX_PHOTO_SCALE,
  MAX_PHOTOS,
  stampSchema,
  type Fragrance,
} from "@scend/contracts";
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestApp } from "../support/create-test-app.ts";
import { FakeStorage } from "../support/fake-storage.ts";
import { WEB_ORIGIN } from "../support/test-environment.ts";
import {
  createDesign,
  createStampRequest,
  addOwnFragrance,
  findSharedFragrance,
  listAllStamps,
  PHOTO_PLACEMENT,
  postStamp,
  uploadPhoto,
  uploadStampPicture,
} from "../support/test-stamps.ts";
import { signUpTestUser, type TestUser } from "../support/test-users.ts";

const SIMULTANEOUS_REQUESTS = 10;
const MISSING_ID = "00000000-0000-4000-8000-000000000000";
const CAPTION_FRAME = {
  kind: "caption",
  thickness: 20,
  captionRatio: 7.5,
  color: "#ffffff",
  zIndex: 0,
} as const;

describe("creating a stamp", () => {
  let app: NestExpressApplication;
  let storage: FakeStorage;
  let sharedFragrance: Fragrance;

  async function addPrivateFragrance(user: TestUser) {
    const response = await user.agent
      .post("/stamps/fragrances")
      .set("Origin", WEB_ORIGIN)
      .send({ brandName: "Home Studio", name: "Kitchen Garden", concentration: "unknown" })
      .expect(201);

    return addFragranceResultSchema.parse(response.body).fragrance;
  }

  beforeAll(async () => {
    storage = new FakeStorage();
    app = await createTestApp({ storage });
    sharedFragrance = await findSharedFragrance(app, await signUpTestUser(app));
  });

  afterAll(async () => {
    await app.close();
  });

  it("answers with the stamp, its fragrance and links to its thumbnail and photos", async () => {
    const user = await signUpTestUser(app);
    const request = await createStampRequest(user, sharedFragrance, { photos: 1 });

    const response = await postStamp(user, request).expect(201);
    const stamp = stampSchema.parse(response.body);

    expect(stamp).toEqual({
      id: stamp.id,
      status: "saved",
      design: request.artwork.design,
      fragrance: sharedFragrance,
      thumbnailUrl: await storage.createSignedReadUrl(
        `users/${user.id}/${request.artwork.pictureImageId}-thumbnail.webp`,
      ),
      photos: [
        {
          id: request.artwork.photoImageIds[0],
          url: await storage.createSignedReadUrl(
            `users/${user.id}/${request.artwork.photoImageIds[0]}.webp`,
          ),
        },
      ],
      createdAt: stamp.createdAt,
      updatedAt: stamp.createdAt,
    });
  });

  it("answers no images for a stamp without any", async () => {
    const user = await signUpTestUser(app);

    const response = await postStamp(user, await createStampRequest(user, sharedFragrance));

    expect(stampSchema.parse(response.body).photos).toEqual([]);
  });

  it("stores colours in lower case and ignores unknown fields, such as another user's id", async () => {
    const user = await signUpTestUser(app);
    const otherUser = await signUpTestUser(app);
    const request = await createStampRequest(user, sharedFragrance);

    const response = await postStamp(user, {
      ...request,
      userId: otherUser.id,
      artwork: {
        ...request.artwork,
        design: { ...request.artwork.design, backgroundColor: "#E0458B" },
      },
    }).expect(201);

    expect(stampSchema.parse(response.body).design.backgroundColor).toBe("#e0458b");
    expect(await listAllStamps(user)).toHaveLength(1);
    expect(await listAllStamps(otherUser)).toEqual([]);
  });

  it.each([
    { case: "noise above 1", field: "artwork.design.noise", change: { noise: 2 } },
    {
      case: "a colour that isn't hex",
      field: "artwork.design.backgroundColor",
      change: { backgroundColor: "pink" },
    },
    {
      case: "text scaled past the largest font size",
      field: "artwork.design.texts",
      change: {
        texts: [
          {
            ...PHOTO_PLACEMENT,
            id: "big",
            text: "Big",
            zIndex: 0,
            fontSize: 100,
            fill: "#000000",
            scaleX: 3,
            scaleY: 3,
          },
        ],
      },
    },
    {
      case: "text scaled below the smallest scale",
      field: "artwork.design.texts",
      change: {
        texts: [
          {
            ...PHOTO_PLACEMENT,
            id: "tiny",
            text: "Tiny",
            zIndex: 0,
            fontSize: 24,
            fill: "#000000",
            scaleX: 0.1,
            scaleY: 0.1,
          },
        ],
      },
    },
    {
      case: "texts that share an id",
      field: "artwork.design.texts",
      change: {
        texts: ["a", "b"].map((text, zIndex) => ({
          ...PHOTO_PLACEMENT,
          id: "same",
          text,
          zIndex,
          fontSize: 24,
          fill: "#000000",
        })),
      },
    },
  ])("answers 400 naming $field for $case", async ({ field, change }) => {
    const user = await signUpTestUser(app);
    const request = await createStampRequest(user, sharedFragrance);

    const response = await postStamp(user, {
      ...request,
      artwork: { ...request.artwork, design: { ...request.artwork.design, ...change } },
    }).expect(400);
    const error = apiErrorSchema.parse(response.body);

    expect(error.code).toBe("INVALID_REQUEST");
    expect(error.message).toContain(field);
  });

  it("answers 400 naming fragranceId when it's missing", async () => {
    const user = await signUpTestUser(app);
    const { artwork, status } = await createStampRequest(user, sharedFragrance);

    const response = await postStamp(user, { artwork, status }).expect(400);

    expect(apiErrorSchema.parse(response.body).message).toContain("fragranceId");
  });

  it("answers 400 naming artwork.pictureImageId when it's missing", async () => {
    const user = await signUpTestUser(app);
    const request = await createStampRequest(user, sharedFragrance);
    const { design, photoImageIds } = request.artwork;

    const response = await postStamp(user, {
      ...request,
      artwork: { design, photoImageIds },
    }).expect(400);

    expect(apiErrorSchema.parse(response.body).message).toContain("artwork.pictureImageId");
  });

  it.each([
    { case: "more images than places", photos: 2, photoPlacements: [PHOTO_PLACEMENT] },
    {
      case: "more places than images",
      photos: 1,
      photoPlacements: [PHOTO_PLACEMENT, PHOTO_PLACEMENT],
    },
  ])(
    "answers 400 naming artwork.photoImageIds when the images and their places differ in number: $case",
    async ({ photos, photoPlacements }) => {
      const user = await signUpTestUser(app);
      const request = await createStampRequest(user, sharedFragrance, { photos });

      const response = await postStamp(user, {
        ...request,
        artwork: { ...request.artwork, design: createDesign(photoPlacements) },
      }).expect(400);

      expect(apiErrorSchema.parse(response.body).message).toContain("artwork.photoImageIds");
    },
  );

  it("answers 400 naming artwork.photoImageIds to a fifth image, because a stamp holds four", async () => {
    const user = await signUpTestUser(app);
    const request = await createStampRequest(user, sharedFragrance);

    const response = await postStamp(user, {
      ...request,
      artwork: {
        ...request.artwork,
        design: createDesign(Array.from({ length: MAX_PHOTOS + 1 }, () => PHOTO_PLACEMENT)),
        photoImageIds: Array.from({ length: MAX_PHOTOS + 1 }, () => randomUUID()),
      },
    }).expect(400);

    expect(apiErrorSchema.parse(response.body).message).toContain("artwork.photoImageIds");
  });

  it("answers 400 naming artwork.photoImageIds to the same image twice", async () => {
    const user = await signUpTestUser(app);
    const request = await createStampRequest(user, sharedFragrance);

    const response = await postStamp(user, {
      ...request,
      artwork: {
        ...request.artwork,
        design: createDesign([PHOTO_PLACEMENT, PHOTO_PLACEMENT]),
        photoImageIds: [MISSING_ID, MISSING_ID],
      },
    }).expect(400);

    expect(apiErrorSchema.parse(response.body).message).toContain("artwork.photoImageIds");
  });

  it("answers 400 naming artwork.design.photoPlacements for a photo scaled past the largest scale", async () => {
    const user = await signUpTestUser(app);
    const request = await createStampRequest(user, sharedFragrance, { photos: 1 });
    const photo = { ...PHOTO_PLACEMENT, scaleX: MAX_PHOTO_SCALE + 1, scaleY: MAX_PHOTO_SCALE + 1 };

    const response = await postStamp(user, {
      ...request,
      artwork: { ...request.artwork, design: createDesign([photo]) },
    }).expect(400);

    expect(apiErrorSchema.parse(response.body).message).toContain("artwork.design.photoPlacements");
  });

  it("saves and returns a stamp's frame", async () => {
    const user = await signUpTestUser(app);
    const request = await createStampRequest(user, sharedFragrance);
    const design = { ...request.artwork.design, frame: CAPTION_FRAME };

    const created = await postStamp(user, {
      ...request,
      artwork: { ...request.artwork, design },
    }).expect(201);
    const stamp = stampSchema.parse(created.body);
    const read = await user.agent.get(`/stamps/${stamp.id}`).expect(200);

    expect(stampSchema.parse(read.body).design.frame).toEqual(CAPTION_FRAME);
  });

  it("answers 400 naming artwork.design when two layers share a z-index", async () => {
    const user = await signUpTestUser(app);
    const request = await createStampRequest(user, sharedFragrance, { photos: 1 });
    const design = {
      ...request.artwork.design,
      photoPlacements: [{ ...PHOTO_PLACEMENT, zIndex: 1 }],
      frame: { ...CAPTION_FRAME, zIndex: 1 },
    };

    const response = await postStamp(user, {
      ...request,
      artwork: { ...request.artwork, design },
    }).expect(400);

    expect(apiErrorSchema.parse(response.body).message).toContain(
      "artwork.design: Each layer needs its own z-index",
    );
  });

  it.each([
    { case: "thinner than 2", frame: { ...CAPTION_FRAME, thickness: 1 } },
    { case: "thicker than 48", frame: { ...CAPTION_FRAME, thickness: 49 } },
    { case: "with a caption ratio below 1.5", frame: { ...CAPTION_FRAME, captionRatio: 1.4 } },
  ])("answers 400 naming artwork.design.frame for a frame $case", async ({ frame }) => {
    const user = await signUpTestUser(app);
    const request = await createStampRequest(user, sharedFragrance);
    const design = { ...request.artwork.design, frame };

    const response = await postStamp(user, {
      ...request,
      artwork: { ...request.artwork, design },
    }).expect(400);

    expect(apiErrorSchema.parse(response.body).message).toContain("artwork.design.frame");
  });

  it("saves and returns a stamp's edge", async () => {
    const user = await signUpTestUser(app);
    const request = await createStampRequest(user, sharedFragrance);
    const design = { ...request.artwork.design, edge: { kind: "wavy", size: 9 } } as const;

    const created = await postStamp(user, {
      ...request,
      artwork: { ...request.artwork, design },
    }).expect(201);
    const stamp = stampSchema.parse(created.body);
    const read = await user.agent.get(`/stamps/${stamp.id}`).expect(200);

    expect(stampSchema.parse(read.body).design.edge).toEqual({ kind: "wavy", size: 9 });
  });

  it.each([
    {
      case: "a perforated edge with notches larger than 16",
      edge: { kind: "perforated", size: 17 },
    },
    { case: "a plain edge with corners rounder than 60", edge: { kind: "plain", size: 61 } },
    { case: "a wavy edge with waves smaller than 3", edge: { kind: "wavy", size: 2 } },
    { case: "an edge size that isn't a whole number", edge: { kind: "wavy", size: 7.5 } },
    { case: "an unknown edge type", edge: { kind: "torn", size: 10 } },
  ])("answers 400 naming artwork.design.edge for $case", async ({ edge }) => {
    const user = await signUpTestUser(app);
    const request = await createStampRequest(user, sharedFragrance);
    const design = { ...request.artwork.design, edge };

    const response = await postStamp(user, {
      ...request,
      artwork: { ...request.artwork, design },
    }).expect(400);

    expect(apiErrorSchema.parse(response.body).message).toContain("artwork.design.edge");
  });

  describe("fragrances", () => {
    it("links a shared fragrance or one of your own", async () => {
      const user = await signUpTestUser(app);
      const privateFragrance = await addPrivateFragrance(user);

      const shared = await postStamp(user, await createStampRequest(user, sharedFragrance));
      const own = await postStamp(user, await createStampRequest(user, privateFragrance));

      expect(stampSchema.parse(shared.body).fragrance).toEqual(sharedFragrance);
      expect(stampSchema.parse(own.body).fragrance).toEqual(privateFragrance);
    });

    it("answers someone else's private fragrance exactly like a missing one", async () => {
      const user = await signUpTestUser(app);
      const otherUsersFragrance = await addPrivateFragrance(await signUpTestUser(app));

      const othersResponse = await postStamp(
        user,
        await createStampRequest(user, otherUsersFragrance),
      ).expect(400);
      const missingResponse = await postStamp(
        user,
        await createStampRequest(user, { id: MISSING_ID }),
      ).expect(400);

      expect(apiErrorSchema.parse(othersResponse.body).code).toBe("FRAGRANCE_UNAVAILABLE");
      expect(othersResponse.body).toEqual(missingResponse.body);
    });
  });

  describe("images", () => {
    it.each([
      {
        case: "someone else's picture",
        status: 400,
        code: "PICTURE_UNAVAILABLE",
        change: async () => ({
          pictureImageId: await uploadStampPicture(await signUpTestUser(app)),
        }),
      },
      {
        case: "a photo used as the picture",
        status: 400,
        code: "PICTURE_UNAVAILABLE",
        change: async (user: TestUser) => ({ pictureImageId: await uploadPhoto(user) }),
      },
      {
        case: "someone else's photo",
        status: 409,
        code: "PHOTO_UNAVAILABLE",
        change: async () => ({ photoImageIds: [await uploadPhoto(await signUpTestUser(app))] }),
      },
      {
        case: "a missing photo",
        status: 409,
        code: "PHOTO_UNAVAILABLE",
        change: () => Promise.resolve({ photoImageIds: [MISSING_ID] }),
      },
      {
        case: "a picture used as the photo",
        status: 400,
        code: "NOT_A_PHOTO",
        change: async (user: TestUser) => ({ photoImageIds: [await uploadStampPicture(user)] }),
      },
    ])("answers $status to $case", async ({ status, code, change }) => {
      const user = await signUpTestUser(app);
      const request = await createStampRequest(user, sharedFragrance, { photos: 1 });

      const response = await postStamp(user, {
        ...request,
        artwork: { ...request.artwork, ...(await change(user)) },
      }).expect(status);

      expect(apiErrorSchema.parse(response.body).code).toBe(code);
      expect(await listAllStamps(user)).toEqual([]);
    });

    it.each([
      { image: "picture", code: "PICTURE_IN_USE", field: "pictureImageId" },
      { image: "photo", code: "PHOTO_IN_USE", field: "photoImageIds" },
    ] as const)("answers 400 to a $image another stamp uses", async ({ code, field }) => {
      const user = await signUpTestUser(app);
      const first = await createStampRequest(user, sharedFragrance, { photos: 1 });
      const second = await createStampRequest(user, await addOwnFragrance(user), { photos: 1 });
      await postStamp(user, first).expect(201);

      const response = await postStamp(user, {
        ...second,
        artwork: { ...second.artwork, [field]: first.artwork[field] },
      }).expect(400);

      expect(apiErrorSchema.parse(response.body).code).toBe(code);
    });

    it.each([
      { image: "picture", code: "PICTURE_IN_USE", field: "pictureImageId" },
      { image: "photo", code: "PHOTO_IN_USE", field: "photoImageIds" },
    ] as const)(
      "lets only one of several simultaneous stamps take the same $image",
      async ({ code, field }) => {
        const user = await signUpTestUser(app);
        const requests = await Promise.all(
          Array.from({ length: SIMULTANEOUS_REQUESTS }, async () =>
            createStampRequest(user, await addOwnFragrance(user), { photos: 1 }),
          ),
        );
        const sharedImage = { [field]: requests[0]?.artwork[field] };

        const responses = await Promise.all(
          requests.map((request) =>
            postStamp(user, { ...request, artwork: { ...request.artwork, ...sharedImage } }),
          ),
        );
        const statuses = responses.map((response) => response.status).sort();
        const codes = responses
          .filter((response) => response.status === 400)
          .map((response) => apiErrorSchema.parse(response.body).code);

        expect(statuses).toEqual([201, ...Array<number>(SIMULTANEOUS_REQUESTS - 1).fill(400)]);
        expect(new Set(codes)).toEqual(new Set([code]));
        expect(await listAllStamps(user)).toHaveLength(1);
      },
    );
  });

  describe("one stamp per fragrance", () => {
    it.each(["saved", "draft"] as const)(
      "answers 409 to a second stamp of a fragrance whose stamp is %s",
      async (status) => {
        const user = await signUpTestUser(app);
        await postStamp(user, {
          ...(await createStampRequest(user, sharedFragrance)),
          status,
        }).expect(201);

        const response = await postStamp(
          user,
          await createStampRequest(user, sharedFragrance),
        ).expect(409);

        expect(apiErrorSchema.parse(response.body).code).toBe("FRAGRANCE_ALREADY_STAMPED");
        expect(await listAllStamps(user)).toHaveLength(1);
      },
    );

    it("applies to each user separately, so two people can stamp the same fragrance", async () => {
      const first = await signUpTestUser(app);
      const second = await signUpTestUser(app);

      await postStamp(first, await createStampRequest(first, sharedFragrance)).expect(201);
      const response = await postStamp(second, await createStampRequest(second, sharedFragrance));

      expect(response.status).toBe(201);
    });

    it("lets only one of several simultaneous stamps of the same fragrance through", async () => {
      const user = await signUpTestUser(app);
      const requests = await Promise.all(
        Array.from({ length: SIMULTANEOUS_REQUESTS }, () =>
          createStampRequest(user, sharedFragrance),
        ),
      );

      const responses = await Promise.all(requests.map((request) => postStamp(user, request)));
      const statuses = responses.map((response) => response.status).sort();
      const codes = responses
        .filter((response) => response.status === 409)
        .map((response) => apiErrorSchema.parse(response.body).code);

      expect(statuses).toEqual([201, ...Array<number>(SIMULTANEOUS_REQUESTS - 1).fill(409)]);
      expect(new Set(codes)).toEqual(new Set(["FRAGRANCE_ALREADY_STAMPED"]));
      expect(await listAllStamps(user)).toHaveLength(1);
    });
  });
});
