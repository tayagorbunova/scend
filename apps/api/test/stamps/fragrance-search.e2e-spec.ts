import type { NestExpressApplication } from "@nestjs/platform-express";
import { apiErrorSchema, stampSchema, type Fragrance } from "@scend/contracts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  upsertSharedFragrances,
  type SharedFragrance,
} from "../../src/catalog/helpers/upsert-shared-fragrances.ts";
import { DatabaseService } from "../../src/database/database.service.ts";
import { createTestApp } from "../support/create-test-app.ts";
import {
  createStampRequest,
  findFragrances,
  postStamp,
  searchFragrances,
  toExistingStamp,
} from "../support/test-stamps.ts";
import { signUpTestUser, type TestUser } from "../support/test-users.ts";

const LIMIT_TEST_FRAGRANCE_COUNT = 12;

const SHARED_FRAGRANCES: SharedFragrance[] = [
  { brand: "Tom Ford", name: "Oud Wood", concentration: "eau_de_parfum" },
  { brand: "Tom Ford", name: "Ombré Leather", concentration: "eau_de_parfum" },
  { brand: "Dior", name: "Sauvage", concentration: "eau_de_toilette" },
  { brand: "Dior", name: "Sauvage", concentration: "eau_de_parfum" },
  { brand: "Hermès", name: "Terre d'Hermès", concentration: "eau_de_toilette" },
  { brand: "Jo Malone London", name: "Wood Sage & Sea Salt", concentration: "eau_de_cologne" },
  { brand: "Chanel", name: "N°5", concentration: "eau_de_parfum" },
  { brand: "Chanel", name: "Coco Mademoiselle", concentration: "eau_de_parfum" },
  ...Array.from({ length: LIMIT_TEST_FRAGRANCE_COUNT }, (_, index) => ({
    brand: "Limit Test House",
    name: `Scent ${index + 1}`,
    concentration: "unknown" as const,
  })),
];

function describeFragrance(fragrance: Fragrance) {
  return `${fragrance.brand.name} ${fragrance.name} (${fragrance.concentration})`;
}

describe("fragrance search for a new stamp", () => {
  let app: NestExpressApplication;
  let user: TestUser;

  async function search(query: string) {
    return (await findFragrances(user, query)).map((result) => describeFragrance(result.fragrance));
  }

  async function findOne(searcher: TestUser, query: string) {
    const [result] = await findFragrances(searcher, query);

    if (!result) {
      throw new Error(`Nothing was found for "${query}"`);
    }

    return result;
  }

  beforeAll(async () => {
    app = await createTestApp();
    user = await signUpTestUser(app);

    await upsertSharedFragrances(app.get(DatabaseService).db, SHARED_FRAGRANCES);
  });

  afterAll(async () => {
    await app.close();
  });

  it.each([
    ["missing", undefined],
    ["one character", "a"],
    ["one character after trimming", " a "],
    ["over 100 characters", "a".repeat(101)],
  ])("rejects a query that is %s", async (_case, query) => {
    const response = await searchFragrances(user, query);

    expect(response.status).toBe(400);
    expect(apiErrorSchema.parse(response.body).code).toBe("INVALID_REQUEST");
  });

  it("finds a fragrance by words from its brand and name, in any order and any case", async () => {
    expect(await search("tom ford oud")).toContain("Tom Ford Oud Wood (eau_de_parfum)");
    expect(await search("oud TOM")).toContain("Tom Ford Oud Wood (eau_de_parfum)");
  });

  it("ignores accents", async () => {
    expect(await search("ombre")).toContain("Tom Ford Ombré Leather (eau_de_parfum)");
  });

  it("ignores punctuation", async () => {
    expect(await search("terre hermes")).toContain("Hermès Terre d'Hermès (eau_de_toilette)");
  });

  it('treats "and" and "&" as the same word', async () => {
    expect(await search("wood sage and sea salt")).toContain(
      "Jo Malone London Wood Sage & Sea Salt (eau_de_cologne)",
    );
  });

  it("finds N°5 by its number", async () => {
    expect(await search("chanel 5")).toContain("Chanel N°5 (eau_de_parfum)");
  });

  it("matches the concentration's words, so an EDT search leaves out the EDP", async () => {
    const results = await search("sauvage edt");

    expect(results).toContain("Dior Sauvage (eau_de_toilette)");
    expect(results).not.toContain("Dior Sauvage (eau_de_parfum)");
  });

  it("falls back to similar spellings, best match first, only when no fragrance has every word", async () => {
    expect(await search("tom frod")).toContain("Tom Ford Oud Wood (eau_de_parfum)");
    expect(await search("chanel n5")).toEqual([
      "Chanel N°5 (eau_de_parfum)",
      "Chanel Coco Mademoiselle (eau_de_parfum)",
    ]);
  });

  it("returns at most 10 fragrances", async () => {
    expect(await search("limit test house")).toHaveLength(10);
  });

  it("says which fragrances you already have a stamp for, with what the notice needs to show it", async () => {
    const collector = await signUpTestUser(app);
    const oudWood = (await findOne(collector, "tom ford oud wood")).fragrance;
    const ombreLeather = (await findOne(collector, "tom ford ombre leather")).fragrance;
    const saved = await postStamp(collector, await createStampRequest(collector, oudWood));
    const draft = await postStamp(collector, {
      ...(await createStampRequest(collector, ombreLeather)),
      status: "draft",
    });

    const results = await findFragrances(collector, "tom ford");

    expect(results.map(({ fragrance, stamp }) => [fragrance.name, stamp])).toEqual(
      expect.arrayContaining([
        ["Oud Wood", toExistingStamp(stampSchema.parse(saved.body))],
        ["Ombré Leather", toExistingStamp(stampSchema.parse(draft.body))],
      ]),
    );
    expect((await findOne(collector, "dior sauvage edt")).stamp).toBeNull();
  });

  it("never shows another user's stamps", async () => {
    const owner = await signUpTestUser(app);
    const otherUser = await signUpTestUser(app);
    const n5 = (await findOne(owner, "chanel 5")).fragrance;

    await postStamp(owner, await createStampRequest(owner, n5)).expect(201);

    expect(await findOne(otherUser, "chanel 5")).toEqual({ fragrance: n5, stamp: null });
  });
});
