import type { NestExpressApplication } from "@nestjs/platform-express";
import {
  addFragranceResultSchema,
  apiErrorSchema,
  stampSchema,
  type Fragrance,
} from "@scend/contracts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { upsertSharedFragrances } from "../../src/catalog/helpers/upsert-shared-fragrances.ts";
import { DatabaseService } from "../../src/database/database.service.ts";
import { createTestApp } from "../support/create-test-app.ts";
import { WEB_ORIGIN } from "../support/test-environment.ts";
import {
  createStampRequest,
  findFragrances,
  postStamp,
  toExistingStamp,
} from "../support/test-stamps.ts";
import { signUpTestUser, type TestUser } from "../support/test-users.ts";

const SIMULTANEOUS_REQUESTS = 10;
const OVERSIZED_BODY_LENGTH = 200_000;

describe("adding a fragrance for a new stamp", () => {
  let app: NestExpressApplication;
  let sharedSantal: Fragrance;

  function addFragrance(user: TestUser, body: object) {
    return user.agent.post("/stamps/fragrances").set("Origin", WEB_ORIGIN).send(body);
  }

  function fragranceOf(response: { body: unknown }) {
    return addFragranceResultSchema.parse(response.body).fragrance;
  }

  async function search(user: TestUser, query: string) {
    return (await findFragrances(user, query)).map((result) => result.fragrance);
  }

  beforeAll(async () => {
    app = await createTestApp();

    await upsertSharedFragrances(app.get(DatabaseService).db, [
      { brand: "Le Labo", name: "Santal 33", concentration: "eau_de_parfum" },
    ]);

    const user = await signUpTestUser(app);
    const [santal] = await search(user, "le labo santal 33");

    if (!santal) {
      throw new Error("The shared test fragrance wasn't found");
    }

    sharedSantal = santal;
  });

  afterAll(async () => {
    await app.close();
  });

  it.each([
    ["a missing brand", { name: "First Light", concentration: "unknown" }],
    [
      "a name over 100 characters",
      { brandName: "Studio", name: "a".repeat(101), concentration: "unknown" },
    ],
    [
      "an unknown concentration",
      { brandName: "Studio", name: "First Light", concentration: "edp" },
    ],
  ])("rejects %s", async (_case, body) => {
    const user = await signUpTestUser(app);
    const response = await addFragrance(user, body);

    expect(response.status).toBe(400);
    expect(apiErrorSchema.parse(response.body).code).toBe("INVALID_REQUEST");
  });

  it("answers 413, not 500, when the request body is over the JSON size limit", async () => {
    const user = await signUpTestUser(app);
    const response = await addFragrance(user, {
      brandName: "a".repeat(OVERSIZED_BODY_LENGTH),
      name: "Too Big",
      concentration: "unknown",
    });

    expect(response.status).toBe(413);
    expect(apiErrorSchema.parse(response.body).code).toBe("TOO_LARGE");
  });

  it.each([
    ["brand", { brandName: "!!!", name: "First Light", concentration: "unknown" }],
    ["name", { brandName: "Studio", name: "?!", concentration: "unknown" }],
  ])("rejects a %s without a letter or number", async (_case, body) => {
    const user = await signUpTestUser(app);
    const response = await addFragrance(user, body);

    expect(response.status).toBe(400);
    expect(apiErrorSchema.parse(response.body)).toEqual({
      code: "NEEDS_LETTER_OR_NUMBER",
      message: "Brand and name need at least one letter or number.",
    });
  });

  it("adds a private fragrance that only you can find, by exact or similar spelling", async () => {
    const owner = await signUpTestUser(app);
    const otherUser = await signUpTestUser(app);

    const response = await addFragrance(owner, {
      brandName: "Hidden Atelier",
      name: "Quiet Garden",
      concentration: "unknown",
    });
    const { outcome, fragrance: added, stamp } = addFragranceResultSchema.parse(response.body);

    expect(response.status).toBe(201);
    expect({ outcome, stamp }).toEqual({ outcome: "added", stamp: null });
    expect(added).toMatchObject({
      name: "Quiet Garden",
      concentration: "unknown",
      brand: { name: "Hidden Atelier" },
      isPrivate: true,
    });
    expect(await search(owner, "hidden atelier")).toEqual([added]);
    expect(await search(owner, "hiden atelier")).toEqual([added]);
    expect(await search(otherUser, "hidden atelier")).toEqual([]);
    expect(await search(otherUser, "hiden atelier")).toEqual([]);
  });

  it("returns the shared fragrance instead of adding a copy, ignoring case", async () => {
    const user = await signUpTestUser(app);

    const response = await addFragrance(user, {
      brandName: "LE LABO",
      name: "santal 33",
      concentration: "eau_de_parfum",
    });

    expect(response.status).toBe(200);
    expect(addFragranceResultSchema.parse(response.body)).toEqual({
      outcome: "existing",
      fragrance: sharedSantal,
      stamp: null,
    });
  });

  it("returns your own private fragrance instead of adding a copy, ignoring case", async () => {
    const user = await signUpTestUser(app);

    const first = await addFragrance(user, {
      brandName: "Studio",
      name: "Second Light",
      concentration: "parfum",
    });
    const second = await addFragrance(user, {
      brandName: "studio",
      name: "SECOND light",
      concentration: "parfum",
    });

    expect([first.status, second.status]).toEqual([201, 200]);
    expect(addFragranceResultSchema.parse(second.body)).toEqual({
      outcome: "existing",
      fragrance: fragranceOf(first),
      stamp: null,
    });
  });

  it("never returns someone else's private fragrance or brand", async () => {
    const firstUser = await signUpTestUser(app);
    const secondUser = await signUpTestUser(app);
    const body = { brandName: "Studio", name: "Third Light", concentration: "unknown" };

    const first = fragranceOf(await addFragrance(firstUser, body));
    const second = fragranceOf(await addFragrance(secondUser, body));

    expect(second.id).not.toBe(first.id);
    expect(second.brand.id).not.toBe(first.brand.id);
  });

  it("reuses a matching shared brand, ignoring case", async () => {
    const user = await signUpTestUser(app);

    const response = await addFragrance(user, {
      brandName: "le labo",
      name: "Another 13",
      concentration: "unknown",
    });

    expect(response.status).toBe(201);
    expect(fragranceOf(response)).toMatchObject({
      brand: sharedSantal.brand,
      isPrivate: true,
    });
  });

  it("reuses your own private brand, ignoring case", async () => {
    const user = await signUpTestUser(app);

    const dawn = fragranceOf(
      await addFragrance(user, { brandName: "Studio", name: "Dawn", concentration: "unknown" }),
    );
    const dusk = fragranceOf(
      await addFragrance(user, { brandName: "STUDIO", name: "Dusk", concentration: "unknown" }),
    );

    expect(dusk.brand).toEqual(dawn.brand);
  });

  it.each([
    { kind: "a right single quotation mark", apostrophe: "’" },
    { kind: "a left single quotation mark", apostrophe: "‘" },
    { kind: "a modifier letter apostrophe, which counts as a letter", apostrophe: "ʼ" },
  ])("stores $kind as a straight apostrophe", async ({ apostrophe }) => {
    const user = await signUpTestUser(app);

    const response = await addFragrance(user, {
      brandName: `Maison d${apostrophe}Essai`,
      name: `L${apostrophe}Heure Claire`,
      concentration: "unknown",
    });

    expect(response.status).toBe(201);
    expect(fragranceOf(response)).toMatchObject({
      name: "L'Heure Claire",
      brand: { name: "Maison d'Essai" },
    });
  });

  it("adds one fragrance for identical requests sent at once", async () => {
    const user = await signUpTestUser(app);
    const body = { brandName: "Parallel House", name: "Twin", concentration: "unknown" };

    const responses = await Promise.all(
      Array.from({ length: SIMULTANEOUS_REQUESTS }, () => addFragrance(user, body)),
    );
    const statuses = responses.map((response) => response.status);

    expect(statuses.filter((status) => status === 201)).toHaveLength(1);
    expect(statuses.filter((status) => status === 200)).toHaveLength(SIMULTANEOUS_REQUESTS - 1);
    const fragranceIds = responses.map((response) => fragranceOf(response).id);

    expect(new Set(fragranceIds).size).toBe(1);
  });

  it("says you already have a stamp when the fragrance you add again has one", async () => {
    const user = await signUpTestUser(app);
    const body = { brandName: "Studio", name: "Kept Light", concentration: "unknown" };
    const fragrance = fragranceOf(await addFragrance(user, body));
    const stamp = stampSchema.parse(
      (await postStamp(user, await createStampRequest(user, fragrance)).expect(201)).body,
    );

    const response = await addFragrance(user, body);

    expect(addFragranceResultSchema.parse(response.body)).toEqual({
      outcome: "existing",
      fragrance,
      stamp: toExistingStamp(stamp),
    });
  });
});
