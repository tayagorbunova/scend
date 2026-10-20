import type { NestExpressApplication } from "@nestjs/platform-express";
import { apiErrorSchema, perfumeListSchema, type Perfume } from "@scend/contracts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { upsertSharedPerfumes, type SharedPerfume } from "../../src/catalog/index.ts";
import { DatabaseService } from "../../src/database/index.ts";
import { createTestApp } from "../support/create-test-app.ts";
import { signUpTestUser, type TestUser } from "../support/test-users.ts";

const LIMIT_TEST_PERFUME_COUNT = 12;

const SHARED_PERFUMES: SharedPerfume[] = [
  { brand: "Tom Ford", name: "Oud Wood", concentration: "eau_de_parfum" },
  { brand: "Tom Ford", name: "Ombré Leather", concentration: "eau_de_parfum" },
  { brand: "Dior", name: "Sauvage", concentration: "eau_de_toilette" },
  { brand: "Dior", name: "Sauvage", concentration: "eau_de_parfum" },
  { brand: "Hermès", name: "Terre d'Hermès", concentration: "eau_de_toilette" },
  { brand: "Jo Malone London", name: "Wood Sage & Sea Salt", concentration: "eau_de_cologne" },
  { brand: "Chanel", name: "N°5", concentration: "eau_de_parfum" },
  { brand: "Chanel", name: "Coco Mademoiselle", concentration: "eau_de_parfum" },
  ...Array.from({ length: LIMIT_TEST_PERFUME_COUNT }, (_, index) => ({
    brand: "Limit Test House",
    name: `Scent ${index + 1}`,
    concentration: "unknown" as const,
  })),
];

function describePerfume(perfume: Perfume) {
  return `${perfume.brand.name} ${perfume.name} (${perfume.concentration})`;
}

describe("perfume search", () => {
  let app: NestExpressApplication;
  let user: TestUser;

  async function search(query: string) {
    const response = await user.agent.get("/perfumes").query({ query });

    expect(response.status).toBe(200);

    return perfumeListSchema.parse(response.body).items.map(describePerfume);
  }

  beforeAll(async () => {
    app = await createTestApp();
    user = await signUpTestUser(app);

    await upsertSharedPerfumes(app.get(DatabaseService).db, SHARED_PERFUMES);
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
    const response = await user.agent.get("/perfumes").query({ query });

    expect(response.status).toBe(400);
    expect(apiErrorSchema.parse(response.body).code).toBe("INVALID_REQUEST");
  });

  it("finds a perfume by words from its brand and name, in any order and any case", async () => {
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

  it("falls back to similar spellings, best match first, only when no perfume has every word", async () => {
    expect(await search("tom frod")).toContain("Tom Ford Oud Wood (eau_de_parfum)");
    expect(await search("chanel n5")).toEqual([
      "Chanel N°5 (eau_de_parfum)",
      "Chanel Coco Mademoiselle (eau_de_parfum)",
    ]);
  });

  it("returns at most 10 perfumes", async () => {
    expect(await search("limit test house")).toHaveLength(10);
  });
});
