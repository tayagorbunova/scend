import type { NestExpressApplication } from "@nestjs/platform-express";
import type { Fragrance, FragranceList } from "@scend/contracts";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AuthService } from "../src/auth/auth.service.ts";
import { createTestApp } from "./create-test-app.ts";
import { createPrivateFragrance, ensureSharedFragrance } from "./test-fragrances.ts";
import { signUpTestUser, type TestUser } from "./test-users.ts";

const SEARCH_LIMIT_FRAGRANCE_COUNT = 12;

describe("fragrances", () => {
  let app: NestExpressApplication;
  let webOrigin: string;
  let owner: TestUser;
  let otherUser: TestUser;
  let oudWood: Fragrance;
  let ombreLeather: Fragrance;
  let sauvageEdt: Fragrance;
  let sauvageEdp: Fragrance;
  let terreDHermes: Fragrance;
  let woodSageAndSeaSalt: Fragrance;
  let chanelNo5: Fragrance;
  let cocoMademoiselle: Fragrance;

  async function search(user: TestUser, query: string) {
    const response = await user.agent.get("/fragrances").query({ query }).expect(200);

    return (response.body as FragranceList).items;
  }

  beforeAll(async () => {
    app = await createTestApp();
    webOrigin = app.get(AuthService).config.webOrigin;

    owner = await signUpTestUser(app);
    otherUser = await signUpTestUser(app);

    oudWood = await ensureSharedFragrance(app, {
      brandName: "Tom Ford",
      name: "Oud Wood",
      concentration: "eau_de_parfum",
    });
    ombreLeather = await ensureSharedFragrance(app, {
      brandName: "Tom Ford",
      name: "Ombré Leather",
      concentration: "eau_de_parfum",
    });
    sauvageEdt = await ensureSharedFragrance(app, {
      brandName: "Dior",
      name: "Sauvage",
      concentration: "eau_de_toilette",
    });
    sauvageEdp = await ensureSharedFragrance(app, {
      brandName: "Dior",
      name: "Sauvage",
      concentration: "eau_de_parfum",
    });
    terreDHermes = await ensureSharedFragrance(app, {
      brandName: "Hermès",
      name: "Terre d'Hermès",
      concentration: "eau_de_toilette",
    });
    woodSageAndSeaSalt = await ensureSharedFragrance(app, {
      brandName: "Jo Malone London",
      name: "Wood Sage & Sea Salt",
      concentration: "eau_de_cologne",
    });
    chanelNo5 = await ensureSharedFragrance(app, {
      brandName: "Chanel",
      name: "N°5",
      concentration: "eau_de_parfum",
    });
    cocoMademoiselle = await ensureSharedFragrance(app, {
      brandName: "Chanel",
      name: "Coco Mademoiselle",
      concentration: "eau_de_parfum",
    });

    for (let number = 1; number <= SEARCH_LIMIT_FRAGRANCE_COUNT; number += 1) {
      await ensureSharedFragrance(app, {
        brandName: "Limit Test House",
        name: `Scent ${number}`,
        concentration: "unknown",
      });
    }
  });

  afterAll(async () => {
    await app?.close();
  });

  describe("GET /fragrances", () => {
    it("rejects signed-out requests", async () => {
      await request(app.getHttpServer()).get("/fragrances").query({ query: "oud" }).expect(401);
    });

    it("rejects a missing, too short or too long query", async () => {
      await owner.agent.get("/fragrances").expect(400);
      await owner.agent.get("/fragrances").query({ query: "a" }).expect(400);
      await owner.agent.get("/fragrances").query({ query: " a " }).expect(400);
      await owner.agent
        .get("/fragrances")
        .query({ query: "a".repeat(101) })
        .expect(400);
    });

    it("finds a perfume by words from its brand and name, in any order", async () => {
      expect(await search(owner, "tom ford oud")).toContainEqual(oudWood);
      expect(await search(owner, "oud TOM")).toContainEqual(oudWood);
    });

    it("ignores accents", async () => {
      expect(await search(owner, "ombre")).toContainEqual(ombreLeather);
    });

    it("matches the concentration's search words", async () => {
      const items = await search(owner, "sauvage edt");

      expect(items).toContainEqual(sauvageEdt);
      expect(items).not.toContainEqual(sauvageEdp);
    });

    it("ignores punctuation", async () => {
      expect(await search(owner, "terre hermes")).toContainEqual(terreDHermes);
    });

    it('matches "and" to "&"', async () => {
      expect(await search(owner, "wood sage and sea salt")).toContainEqual(woodSageAndSeaSalt);
    });

    it("finds N°5 by its number", async () => {
      expect(await search(owner, "chanel 5")).toContainEqual(chanelNo5);
    });

    it("falls back to similar spellings when no perfume has every word", async () => {
      expect(await search(owner, "tom frod")).toContainEqual(oudWood);
      expect(await search(owner, "chanel n5")).toEqual([chanelNo5, cocoMademoiselle]);
    });

    it("returns at most 10 perfumes", async () => {
      expect(await search(owner, "limit test house")).toHaveLength(10);
    });

    it("shows your private perfumes, marked private, and never someone else's", async () => {
      const privateFragrance = await createPrivateFragrance(app, owner, {
        brandName: "Hidden Atelier",
        name: "Quiet Garden",
        concentration: "unknown",
      });

      expect(privateFragrance.isPrivate).toBe(true);
      expect(await search(owner, "hidden atelier")).toEqual([privateFragrance]);
      expect(await search(owner, "hiden atelier")).toEqual([privateFragrance]);
      expect(await search(otherUser, "hidden atelier")).toEqual([]);
      expect(await search(otherUser, "hiden atelier")).toEqual([]);
    });
  });

  describe("POST /fragrances", () => {
    function addFragrance(user: TestUser, body: object) {
      return user.agent.post("/fragrances").set("Origin", webOrigin).send(body);
    }

    it("rejects requests from another website", async () => {
      await owner.agent
        .post("/fragrances")
        .set("Origin", "https://attacker.example")
        .send({ brandName: "Small Batch Studio", name: "First Light", concentration: "unknown" })
        .expect(403);
    });

    it("rejects invalid fields", async () => {
      await addFragrance(owner, { name: "First Light", concentration: "unknown" }).expect(400);

      await addFragrance(owner, {
        brandName: "Small Batch Studio",
        name: "a".repeat(101),
        concentration: "unknown",
      }).expect(400);

      await addFragrance(owner, {
        brandName: "Small Batch Studio",
        name: "First Light",
        concentration: "edp",
      }).expect(400);
    });

    it("rejects a brand or name without letters or numbers", async () => {
      await addFragrance(owner, {
        brandName: "!!!",
        name: "First Light",
        concentration: "unknown",
      }).expect(400);

      await addFragrance(owner, {
        brandName: "Small Batch Studio",
        name: "?!",
        concentration: "unknown",
      }).expect(400);
    });

    it("adds a private perfume that only you can find", async () => {
      const user = await signUpTestUser(app);

      const response = await addFragrance(user, {
        brandName: "Small Batch Studio",
        name: "First Light",
        concentration: "unknown",
      }).expect(201);
      const added = response.body as Fragrance;

      expect(added).toMatchObject({
        name: "First Light",
        concentration: "unknown",
        brand: { name: "Small Batch Studio" },
        isPrivate: true,
      });
      expect(await search(user, "first light")).toEqual([added]);
      expect(await search(otherUser, "first light")).toEqual([]);
    });

    it("returns the shared perfume instead of adding a copy", async () => {
      const response = await addFragrance(owner, {
        brandName: "TOM FORD",
        name: "oud wood",
        concentration: "eau_de_parfum",
      }).expect(200);

      expect(response.body).toEqual(oudWood);
    });

    it("returns your own private perfume instead of adding a copy", async () => {
      const user = await signUpTestUser(app);

      const first = await addFragrance(user, {
        brandName: "Small Batch Studio",
        name: "Second Light",
        concentration: "parfum",
      }).expect(201);

      const second = await addFragrance(user, {
        brandName: "small batch studio",
        name: "SECOND light",
        concentration: "parfum",
      }).expect(200);

      expect(second.body).toEqual(first.body);
    });

    it("never returns someone else's private perfume or brand", async () => {
      const firstUser = await signUpTestUser(app);
      const secondUser = await signUpTestUser(app);
      const body = {
        brandName: "Small Batch Studio",
        name: "Third Light",
        concentration: "unknown",
      };

      const first = await addFragrance(firstUser, body).expect(201);
      const second = await addFragrance(secondUser, body).expect(201);
      const firstFragrance = first.body as Fragrance;
      const secondFragrance = second.body as Fragrance;

      expect(secondFragrance.id).not.toBe(firstFragrance.id);
      expect(secondFragrance.brand.id).not.toBe(firstFragrance.brand.id);
    });

    it("reuses a shared brand", async () => {
      const response = await addFragrance(owner, {
        brandName: "tom ford",
        name: "Velvet Test",
        concentration: "unknown",
      }).expect(201);

      expect(response.body).toMatchObject({ brand: oudWood.brand, isPrivate: true });
    });

    it("reuses your own private brand", async () => {
      const user = await signUpTestUser(app);

      const first = await addFragrance(user, {
        brandName: "Small Batch Studio",
        name: "Dawn",
        concentration: "unknown",
      }).expect(201);

      const second = await addFragrance(user, {
        brandName: "SMALL BATCH STUDIO",
        name: "Dusk",
        concentration: "unknown",
      }).expect(201);

      expect((second.body as Fragrance).brand).toEqual((first.body as Fragrance).brand);
    });

    it("stores straight apostrophes", async () => {
      const user = await signUpTestUser(app);

      const response = await addFragrance(user, {
        brandName: "Maison d’Essai",
        name: "L’Heure Claire",
        concentration: "unknown",
      }).expect(201);

      expect(response.body).toMatchObject({
        name: "L'Heure Claire",
        brand: { name: "Maison d'Essai" },
      });
    });

    it("returns one perfume for two identical requests sent at once", async () => {
      const user = await signUpTestUser(app);
      const body = { brandName: "Parallel House", name: "Twin", concentration: "unknown" };

      const responses = await Promise.all([addFragrance(user, body), addFragrance(user, body)]);

      expect(responses.map((response) => response.status).sort()).toEqual([200, 201]);
      expect(responses[0].body).toEqual(responses[1].body);
    });
  });
});
