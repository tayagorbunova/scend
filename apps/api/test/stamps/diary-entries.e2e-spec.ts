import type { NestExpressApplication } from "@nestjs/platform-express";
import {
  apiErrorSchema,
  DIARY_PHOTOS_MAX,
  DIARY_TEXT_MAX_LENGTH,
  diaryEntrySchema,
} from "@scend/contracts";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { DatabaseService } from "../../src/database/database.service.ts";
import { images } from "../../src/images/images.schema.ts";
import { createTestApp } from "../support/create-test-app.ts";
import { FakeStorage } from "../support/fake-storage.ts";
import {
  createSavedStamp,
  deleteDiaryEntry,
  listDiaryEntries,
  postDiaryEntry,
  putDiaryEntry,
  uploadDiaryPhoto,
} from "../support/test-diary.ts";
import { uploadPhoto } from "../support/test-stamps.ts";
import { signUpTestUser, type TestUser } from "../support/test-users.ts";

const MISSING_ID = "00000000-0000-4000-8000-000000000000";

describe("the Scend diary", () => {
  let app: NestExpressApplication;
  let storage: FakeStorage;

  async function postEntry(user: TestUser, stampId: string, body: object) {
    const response = await postDiaryEntry(user, stampId, body).expect(201);

    return diaryEntrySchema.parse(response.body);
  }

  function storedKeyOf(user: TestUser, imageId: string) {
    return `users/${user.id}/${imageId}.webp`;
  }

  function countImages(user: TestUser) {
    return app.get(DatabaseService).db.$count(images, eq(images.userId, user.id));
  }

  beforeAll(async () => {
    storage = new FakeStorage();
    app = await createTestApp({ storage });
  });

  afterAll(async () => {
    await app.close();
  });

  describe("posting", () => {
    it("keeps the text and the photos in the order they were added, and lists entries newest first", async () => {
      const user = await signUpTestUser(app);
      const stamp = await createSavedStamp(user);
      const [first, second] = [await uploadDiaryPhoto(user), await uploadDiaryPhoto(user)];

      const older = await postEntry(user, stamp.id, { text: "First wear", photoImageIds: [] });
      const newer = await postEntry(user, stamp.id, {
        text: "Lisbon",
        photoImageIds: [second.id, first.id],
      });

      expect(newer.photos.map((photo) => photo.id)).toEqual([second.id, first.id]);
      expect(newer.photos[0]).toMatchObject({ width: 300, height: 200 });
      expect((await listDiaryEntries(user, stamp.id)).map((entry) => entry.id)).toEqual([
        newer.id,
        older.id,
      ]);
    });

    it("trims the text and accepts an entry that is only a photo", async () => {
      const user = await signUpTestUser(app);
      const stamp = await createSavedStamp(user);
      const photo = await uploadDiaryPhoto(user);

      const trimmed = await postEntry(user, stamp.id, {
        text: "  softer today \n",
        photoImageIds: [],
      });
      const photoOnly = await postEntry(user, stamp.id, { text: "", photoImageIds: [photo.id] });

      expect(trimmed.text).toBe("softer today");
      expect(photoOnly.text).toBe("");
    });

    it.each([
      { case: "neither text nor photos", body: { text: "   ", photoImageIds: [] } },
      {
        case: "more than the text limit",
        body: { text: "x".repeat(DIARY_TEXT_MAX_LENGTH + 1), photoImageIds: [] },
      },
      {
        case: "more than the photo limit",
        body: {
          text: "",
          photoImageIds: Array.from({ length: DIARY_PHOTOS_MAX + 1 }, () => randomUUID()),
        },
      },
      { case: "the same photo twice", body: { text: "", photoImageIds: [MISSING_ID, MISSING_ID] } },
    ])("answers 400 INVALID_REQUEST to $case", async ({ body }) => {
      const user = await signUpTestUser(app);
      const stamp = await createSavedStamp(user);

      const response = await postDiaryEntry(user, stamp.id, body).expect(400);

      expect(apiErrorSchema.parse(response.body).code).toBe("INVALID_REQUEST");
      expect(await listDiaryEntries(user, stamp.id)).toEqual([]);
    });

    it("answers 404 STAMP_NOT_FOUND for someone else's stamp, and its owner's diary stays empty", async () => {
      const user = await signUpTestUser(app);
      const owner = await signUpTestUser(app);
      const stamp = await createSavedStamp(owner);

      const posted = await postDiaryEntry(user, stamp.id, { text: "Mine?", photoImageIds: [] });
      const listed = await user.agent.get(`/stamps/${stamp.id}/diary-entries`);

      expect(posted.status).toBe(404);
      expect(apiErrorSchema.parse(posted.body).code).toBe("STAMP_NOT_FOUND");
      expect(listed.status).toBe(404);
      expect(await listDiaryEntries(owner, stamp.id)).toEqual([]);
    });

    it.each(["someone else's diary photo", "a stamp photo", "a missing photo"] as const)(
      "answers 400 DIARY_PHOTO_UNAVAILABLE for %s",
      async (photoCase) => {
        const user = await signUpTestUser(app);
        const stamp = await createSavedStamp(user);
        const photoIds = {
          "someone else's diary photo": async () =>
            (await uploadDiaryPhoto(await signUpTestUser(app))).id,
          "a stamp photo": () => uploadPhoto(user),
          "a missing photo": () => Promise.resolve(MISSING_ID),
        };

        const response = await postDiaryEntry(user, stamp.id, {
          text: "",
          photoImageIds: [await photoIds[photoCase]()],
        }).expect(400);

        expect(apiErrorSchema.parse(response.body).code).toBe("DIARY_PHOTO_UNAVAILABLE");
      },
    );

    it("answers 400 DIARY_PHOTO_IN_USE for a photo that is already in another entry", async () => {
      const user = await signUpTestUser(app);
      const stamp = await createSavedStamp(user);
      const photo = await uploadDiaryPhoto(user);

      await postEntry(user, stamp.id, { text: "", photoImageIds: [photo.id] });
      const response = await postDiaryEntry(user, stamp.id, {
        text: "Again",
        photoImageIds: [photo.id],
      }).expect(400);

      expect(apiErrorSchema.parse(response.body).code).toBe("DIARY_PHOTO_IN_USE");
    });

    it("gives a photo to only one of two entries posted at the same moment", async () => {
      const user = await signUpTestUser(app);
      const stamp = await createSavedStamp(user);
      const photo = await uploadDiaryPhoto(user);

      const responses = await Promise.all(
        ["One", "Two"].map((text) =>
          postDiaryEntry(user, stamp.id, { text, photoImageIds: [photo.id] }),
        ),
      );

      expect(responses.map((response) => response.status).sort()).toEqual([201, 400]);
      expect(await listDiaryEntries(user, stamp.id)).toHaveLength(1);
    });
  });

  describe("editing", () => {
    it("replaces the text and photos, keeps the date it was added, and deletes the files of removed photos", async () => {
      const user = await signUpTestUser(app);
      const stamp = await createSavedStamp(user);
      const [kept, removed, added] = [
        await uploadDiaryPhoto(user),
        await uploadDiaryPhoto(user),
        await uploadDiaryPhoto(user),
      ];
      const entry = await postEntry(user, stamp.id, {
        text: "Before",
        photoImageIds: [kept.id, removed.id],
      });

      const response = await putDiaryEntry(user, stamp.id, entry.id, {
        text: "After",
        photoImageIds: [added.id, kept.id],
      }).expect(200);
      const edited = diaryEntrySchema.parse(response.body);

      expect(edited).toMatchObject({ id: entry.id, text: "After", createdAt: entry.createdAt });
      expect(edited.photos.map((photo) => photo.id)).toEqual([added.id, kept.id]);
      expect(storage.files.has(storedKeyOf(user, removed.id))).toBe(false);
      expect(storage.files.has(storedKeyOf(user, kept.id))).toBe(true);
      expect(await countImages(user)).toBe(3);
    });

    it.each([
      { case: "an entry of another stamp", entryOf: "other-stamp" },
      { case: "a missing entry", entryOf: "missing" },
    ] as const)("answers 404 DIARY_ENTRY_NOT_FOUND for $case", async ({ entryOf }) => {
      const user = await signUpTestUser(app);
      const stamp = await createSavedStamp(user);
      const otherStamp = await createSavedStamp(user);
      const otherEntry = await postEntry(user, otherStamp.id, {
        text: "Elsewhere",
        photoImageIds: [],
      });
      const ids = { "other-stamp": otherEntry.id, missing: MISSING_ID };

      const response = await putDiaryEntry(user, stamp.id, ids[entryOf], {
        text: "Changed",
        photoImageIds: [],
      }).expect(404);

      expect(apiErrorSchema.parse(response.body).code).toBe("DIARY_ENTRY_NOT_FOUND");
      expect((await listDiaryEntries(user, otherStamp.id))[0]?.text).toBe("Elsewhere");
    });
  });

  describe("deleting", () => {
    it("answers 204 and removes the entry with its photo rows and files", async () => {
      const user = await signUpTestUser(app);
      const stamp = await createSavedStamp(user);
      const photo = await uploadDiaryPhoto(user);
      const entry = await postEntry(user, stamp.id, {
        text: "Gone soon",
        photoImageIds: [photo.id],
      });
      const imagesBefore = await countImages(user);

      const response = await deleteDiaryEntry(user, stamp.id, entry.id).expect(204);

      expect(response.text).toBe("");
      expect(await listDiaryEntries(user, stamp.id)).toEqual([]);
      expect(await countImages(user)).toBe(imagesBefore - 1);
      expect(storage.files.has(storedKeyOf(user, photo.id))).toBe(false);
    });

    it("answers 404 STAMP_NOT_FOUND for someone else's entry, which stays", async () => {
      const user = await signUpTestUser(app);
      const owner = await signUpTestUser(app);
      const stamp = await createSavedStamp(owner);
      const entry = await postEntry(owner, stamp.id, { text: "Mine", photoImageIds: [] });

      const response = await deleteDiaryEntry(user, stamp.id, entry.id).expect(404);

      expect(apiErrorSchema.parse(response.body).code).toBe("STAMP_NOT_FOUND");
      expect(await listDiaryEntries(owner, stamp.id)).toHaveLength(1);
    });
  });
});
