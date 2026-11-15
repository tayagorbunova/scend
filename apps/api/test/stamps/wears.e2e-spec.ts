import type { NestExpressApplication } from "@nestjs/platform-express";
import {
  apiErrorSchema,
  WEAR_NOTE_MAX_LENGTH,
  WEAR_STAMPS_MAX,
  WEARS_PAGE_SIZE,
  wearSchema,
} from "@scend/contracts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestApp } from "../support/create-test-app.ts";
import { deleteStamp } from "../support/test-stamps.ts";
import { signUpTestUser } from "../support/test-users.ts";
import {
  createStamp,
  createWear,
  daysFromToday,
  deleteWear,
  getWear,
  getWearPage,
  listAllWears,
  listWearPage,
  postWear,
  putWear,
  wearBody,
} from "../support/test-wears.ts";

const MISSING_ID = "00000000-0000-4000-8000-000000000000";

describe("wears", () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  describe("listing", () => {
    it("lists wears newest day first and latest added first within a day", async () => {
      const user = await signUpTestUser(app);
      const stamp = await createStamp(user);
      const older = await createWear(user, wearBody([stamp.id], { wornOn: daysFromToday(-2) }));
      const earlierToday = await createWear(user, wearBody([stamp.id]));
      const laterToday = await createWear(user, wearBody([stamp.id]));

      const page = await listWearPage(user);

      expect(page.items.map((wear) => wear.id)).toEqual([laterToday.id, earlierToday.id, older.id]);
      expect(page.nextCursor).toBeNull();
    });

    it("pages 30 at a time and joins up a day split across pages", async () => {
      const user = await signUpTestUser(app);
      const stamp = await createStamp(user);
      const created = [];

      for (let index = 0; index < WEARS_PAGE_SIZE + 2; index += 1) {
        created.push(await createWear(user, wearBody([stamp.id])));
      }

      const first = await listWearPage(user);
      const second = await listWearPage(user, { cursor: first.nextCursor ?? undefined });

      expect(first.items).toHaveLength(WEARS_PAGE_SIZE);
      expect(second.items).toHaveLength(2);
      expect(second.nextCursor).toBeNull();
      expect([...first.items, ...second.items].map((wear) => wear.id)).toEqual(
        created.map((wear) => wear.id).reverse(),
      );
    });

    it("answers 400 INVALID_REQUEST for a cursor it didn't give out", async () => {
      const user = await signUpTestUser(app);

      const response = await getWearPage(user, { cursor: "not-a-cursor" }).expect(400);

      expect(apiErrorSchema.parse(response.body).code).toBe("INVALID_REQUEST");
    });

    it("lists only your own wears", async () => {
      const user = await signUpTestUser(app);
      const other = await signUpTestUser(app);

      await createWear(other, wearBody([(await createStamp(other)).id]));

      expect((await listWearPage(user)).items).toEqual([]);
    });

    it("lists only the wears that include the given stamp, layered ones too", async () => {
      const user = await signUpTestUser(app);
      const [lime, coco] = [await createStamp(user), await createStamp(user)];
      const limeAlone = await createWear(user, wearBody([lime.id], { wornOn: daysFromToday(-2) }));

      await createWear(user, wearBody([coco.id], { wornOn: daysFromToday(-1) }));

      const layered = await createWear(user, wearBody([coco.id, lime.id]));

      const page = await listWearPage(user, { stampId: lime.id });

      expect(page.items.map((wear) => wear.id)).toEqual([layered.id, limeAlone.id]);
      expect(page.nextCursor).toBeNull();
    });

    it("pages a stamp's wears 30 at a time, skipping other stamps' wears", async () => {
      const user = await signUpTestUser(app);
      const [lime, coco] = [await createStamp(user), await createStamp(user)];
      const limeWears = [];

      await createWear(user, wearBody([coco.id]));

      for (let index = 0; index < WEARS_PAGE_SIZE + 1; index += 1) {
        limeWears.push(await createWear(user, wearBody([lime.id])));
      }

      await createWear(user, wearBody([coco.id]));

      const first = await listWearPage(user, { stampId: lime.id });
      const second = await listWearPage(user, {
        stampId: lime.id,
        cursor: first.nextCursor ?? undefined,
      });

      expect(first.items).toHaveLength(WEARS_PAGE_SIZE);
      expect(second.items).toHaveLength(1);
      expect(second.nextCursor).toBeNull();
      expect([...first.items, ...second.items].map((wear) => wear.id)).toEqual(
        limeWears.map((wear) => wear.id).reverse(),
      );
    });

    it("returns an empty page for another user's stamp", async () => {
      const user = await signUpTestUser(app);
      const other = await signUpTestUser(app);
      const othersStamp = await createStamp(other);

      await createWear(other, wearBody([othersStamp.id]));
      await createWear(user, wearBody([(await createStamp(user)).id]));

      expect((await listWearPage(user, { stampId: othersStamp.id })).items).toEqual([]);
    });

    it("answers 400 INVALID_REQUEST for a stamp id that isn't a UUID", async () => {
      const user = await signUpTestUser(app);

      const response = await getWearPage(user, { stampId: "lime" }).expect(400);

      expect(apiErrorSchema.parse(response.body).code).toBe("INVALID_REQUEST");
    });
  });

  describe("loading one", () => {
    it("returns your wear by its id", async () => {
      const user = await signUpTestUser(app);
      const stamp = await createStamp(user);
      const wear = await createWear(
        user,
        wearBody([stamp.id], { moods: ["calm"], note: "Quiet Sunday." }),
      );

      const response = await getWear(user, wear.id).expect(200);

      expect(wearSchema.parse(response.body)).toEqual(wear);
    });

    it("answers 404 WEAR_NOT_FOUND for someone else's wear when loading it", async () => {
      const user = await signUpTestUser(app);
      const owner = await signUpTestUser(app);
      const wear = await createWear(owner, wearBody([(await createStamp(owner)).id]));

      const response = await getWear(user, wear.id).expect(404);

      expect(apiErrorSchema.parse(response.body).code).toBe("WEAR_NOT_FOUND");
    });
  });

  describe("writing", () => {
    it("keeps a layered wear's fragrances in the order they were picked", async () => {
      const user = await signUpTestUser(app);
      const [first, second, third] = [
        await createStamp(user),
        await createStamp(user),
        await createStamp(user),
      ];

      const wear = await createWear(user, wearBody([second.id, third.id, first.id]));

      expect(wear.stampIds).toEqual([second.id, third.id, first.id]);
      expect((await listAllWears(user))[0]?.stampIds).toEqual([second.id, third.id, first.id]);
    });

    it("keeps several answers for every question, in the order they were picked", async () => {
      const user = await signUpTestUser(app);
      const stamp = await createStamp(user);
      const answers = {
        occasions: ["work", "date"],
        moods: ["romantic", "calm", "tired"],
        weather: ["windy", "sunny"],
        temperatures: ["cool", "mild"],
        timesOfDay: ["evening", "morning"],
        note: "  Dinner after work.  ",
      };

      const wear = await createWear(user, wearBody([stamp.id], answers));

      expect(wear).toMatchObject({ ...answers, note: "Dinner after work." });
    });

    it.each([
      { case: "someone else's stamp", stampOf: "other" },
      { case: "a draft stamp", stampOf: "draft" },
      { case: "a missing id", stampOf: "missing" },
    ] as const)("answers 400 WEAR_STAMP_UNAVAILABLE for $case", async ({ stampOf }) => {
      const user = await signUpTestUser(app);
      const ids = {
        other: async () => (await createStamp(await signUpTestUser(app))).id,
        draft: async () => (await createStamp(user, "draft")).id,
        missing: () => Promise.resolve(MISSING_ID),
      };

      const response = await postWear(user, wearBody([await ids[stampOf]()])).expect(400);

      expect(apiErrorSchema.parse(response.body).code).toBe("WEAR_STAMP_UNAVAILABLE");
      expect(await listAllWears(user)).toEqual([]);
    });

    it.each([
      { case: "no fragrance", stampCount: 0 },
      { case: "more than 20 fragrances", stampCount: WEAR_STAMPS_MAX + 1 },
      { case: "the same answer twice in a question", overrides: { moods: ["calm", "calm"] } },
      { case: "an answer that isn't an option", overrides: { weather: ["hail"] } },
      {
        case: "a note over 5,000 characters",
        overrides: { note: "x".repeat(WEAR_NOTE_MAX_LENGTH + 1) },
      },
    ])("answers 400 INVALID_REQUEST for $case", async ({ overrides, stampCount = 1 }) => {
      const user = await signUpTestUser(app);
      const stamp = await createStamp(user);
      const stampIds = Array.from({ length: stampCount }, (_, index) =>
        index === 0 ? stamp.id : crypto.randomUUID(),
      );

      const response = await postWear(user, wearBody(stampIds, overrides)).expect(400);

      expect(apiErrorSchema.parse(response.body).code).toBe("INVALID_REQUEST");
    });

    it("accepts a date years ahead", async () => {
      const user = await signUpTestUser(app);
      const stamp = await createStamp(user);

      const response = await postWear(user, wearBody([stamp.id], { wornOn: "2036-02-29" })).expect(
        201,
      );

      expect(wearSchema.parse(response.body).wornOn).toBe("2036-02-29");
    });

    it("edit replaces the answers and fragrances and keeps createdAt", async () => {
      const user = await signUpTestUser(app);
      const [first, second] = [await createStamp(user), await createStamp(user)];
      const wear = await createWear(user, wearBody([first.id], { moods: ["happy"] }));

      const response = await putWear(
        user,
        wear.id,
        wearBody([second.id, first.id], {
          wornOn: daysFromToday(-1),
          moods: ["sad"],
          note: "Changed",
        }),
      ).expect(200);
      const edited = wearSchema.parse(response.body);

      expect(edited).toMatchObject({
        id: wear.id,
        wornOn: daysFromToday(-1),
        stampIds: [second.id, first.id],
        moods: ["sad"],
        note: "Changed",
        createdAt: wear.createdAt,
      });
    });

    it("answers 404 WEAR_NOT_FOUND for someone else's wear, which stays", async () => {
      const user = await signUpTestUser(app);
      const owner = await signUpTestUser(app);
      const ownerStamp = await createStamp(owner);
      const wear = await createWear(owner, wearBody([ownerStamp.id]));
      const userStamp = await createStamp(user);

      const edited = await putWear(user, wear.id, wearBody([userStamp.id])).expect(404);
      const deleted = await deleteWear(user, wear.id).expect(404);

      expect(apiErrorSchema.parse(edited.body).code).toBe("WEAR_NOT_FOUND");
      expect(apiErrorSchema.parse(deleted.body).code).toBe("WEAR_NOT_FOUND");
      expect((await listAllWears(owner)).map((item) => item.id)).toEqual([wear.id]);
    });

    it("delete removes the wear", async () => {
      const user = await signUpTestUser(app);
      const wear = await createWear(user, wearBody([(await createStamp(user)).id]));

      const response = await deleteWear(user, wear.id).expect(204);

      expect(response.text).toBe("");
      expect(await listAllWears(user)).toEqual([]);
    });

    it("a wear written while its stamp is deleted ends up either complete or refused, never pointing at a deleted stamp", async () => {
      const user = await signUpTestUser(app);
      const kept = await createStamp(user);
      const deleted = await createStamp(user);

      const [posted, removed] = await Promise.all([
        postWear(user, wearBody([kept.id, deleted.id])),
        deleteStamp(user, deleted.id),
      ]);

      expect([201, 400]).toContain(posted.status);
      expect(removed.status).toBe(204);

      const wears = await listAllWears(user);

      expect(wears.flatMap((wear) => wear.stampIds)).not.toContain(deleted.id);
    });
  });
});
