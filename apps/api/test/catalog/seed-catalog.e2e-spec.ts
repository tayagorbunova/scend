import { randomUUID } from "node:crypto";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedCatalog, type SeedBrand } from "../../src/catalog/helpers/seed-catalog.ts";
import { DatabaseService } from "../../src/database/database.service.ts";
import { createTestApp } from "../support/create-test-app.ts";
import {
  addOwnFragrance,
  createStampRequest,
  findFragrances,
  postStamp,
} from "../support/test-stamps.ts";
import { signUpTestUser, type TestUser } from "../support/test-users.ts";

describe("seeding the shared catalog", () => {
  let app: NestExpressApplication;
  let user: TestUser;

  function seed(brands: SeedBrand[]) {
    return seedCatalog(app.get(DatabaseService).db, brands);
  }

  async function search(query: string) {
    return (await findFragrances(user, query)).map(({ fragrance }) => ({
      id: fragrance.id,
      name: fragrance.name,
    }));
  }

  beforeAll(async () => {
    app = await createTestApp();
    user = await signUpTestUser(app);
  });

  afterAll(async () => {
    await app.close();
  });

  it("renames a shared fragrance in place when its name changes in the seed", async () => {
    const brandId = randomUUID();
    const fragranceId = randomUUID();

    await seed([
      {
        id: brandId,
        name: "Rename House",
        fragrances: [{ id: fragranceId, name: "First Name", concentration: "eau_de_parfum" }],
      },
    ]);
    await seed([
      {
        id: brandId,
        name: "Rename House",
        fragrances: [{ id: fragranceId, name: "Second Name", concentration: "eau_de_parfum" }],
      },
    ]);

    expect(await search("rename house")).toEqual([{ id: fragranceId, name: "Second Name" }]);
  });

  it("finds a fragrance by its brand's new name after the seed renames the brand", async () => {
    const brandId = randomUUID();
    const sharedScent = {
      id: randomUUID(),
      name: "Shared Scent",
      concentration: "unknown",
    } as const;

    await seed([{ id: brandId, name: "Old House", fragrances: [sharedScent] }]);
    const own = await addOwnFragrance(user, "Old House");
    await seed([{ id: brandId, name: "New House", fragrances: [sharedScent] }]);

    const found = await search("new house");

    expect(found).toHaveLength(2);
    expect(found).toEqual(
      expect.arrayContaining([
        { id: sharedScent.id, name: "Shared Scent" },
        { id: own.id, name: own.name },
      ]),
    );
  });

  it("finds a kept fragrance by its brand's new name after the seed renames the brand", async () => {
    const brandId = randomUUID();
    const wornId = randomUUID();

    await seed([
      {
        id: brandId,
        name: "Former House",
        fragrances: [{ id: wornId, name: "Retired Scent", concentration: "parfum" }],
      },
    ]);
    await postStamp(user, await createStampRequest(user, { id: wornId })).expect(201);
    await seed([{ id: brandId, name: "Present House", fragrances: [] }]);

    expect(await search("present house")).toEqual([{ id: wornId, name: "Retired Scent" }]);
  });

  it("deletes a shared fragrance removed from the seed when nothing uses it", async () => {
    const brandId = randomUUID();
    const keptId = randomUUID();

    await seed([
      {
        id: brandId,
        name: "Delete House",
        fragrances: [
          { id: keptId, name: "Staying", concentration: "eau_de_toilette" },
          { id: randomUUID(), name: "Leaving", concentration: "eau_de_toilette" },
        ],
      },
    ]);
    await seed([
      {
        id: brandId,
        name: "Delete House",
        fragrances: [{ id: keptId, name: "Staying", concentration: "eau_de_toilette" }],
      },
    ]);

    expect(await search("delete house")).toEqual([{ id: keptId, name: "Staying" }]);
  });

  it("keeps a removed fragrance that a stamp uses and lists it", async () => {
    const brandId = randomUUID();
    const wornId = randomUUID();

    await seed([
      {
        id: brandId,
        name: "Keep House",
        fragrances: [{ id: wornId, name: "Worn Scent", concentration: "eau_de_parfum" }],
      },
    ]);
    await postStamp(user, await createStampRequest(user, { id: wornId })).expect(201);

    const result = await seed([{ id: brandId, name: "Keep House", fragrances: [] }]);

    expect(result.keptFragrances).toContainEqual({
      id: wornId,
      brand: "Keep House",
      name: "Worn Scent",
      concentration: "eau_de_parfum",
    });
    expect(await search("keep house")).toEqual([{ id: wornId, name: "Worn Scent" }]);
  });

  it("deletes a shared brand removed from the seed when nothing uses it", async () => {
    const brandId = randomUUID();

    await seed([
      {
        id: brandId,
        name: "Vanished House",
        fragrances: [{ id: randomUUID(), name: "Gone Scent", concentration: "unknown" }],
      },
    ]);
    await seed([]);
    const own = await addOwnFragrance(user, "Vanished House");

    expect(own.brand.id).not.toBe(brandId);
  });

  it("keeps a removed brand that someone's own fragrance uses and lists it", async () => {
    const brandId = randomUUID();

    await seed([
      {
        id: brandId,
        name: "Borrowed House",
        fragrances: [{ id: randomUUID(), name: "Shared Blend", concentration: "unknown" }],
      },
    ]);
    const own = await addOwnFragrance(user, "Borrowed House");

    const result = await seed([]);

    expect(result.keptBrands).toContainEqual({ id: brandId, name: "Borrowed House" });
    expect(await search("borrowed house")).toEqual([{ id: own.id, name: own.name }]);
  });
});
