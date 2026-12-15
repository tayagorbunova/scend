import { eq, inArray, isNull, sql } from "drizzle-orm";
import type { Database, DatabaseTransaction } from "../../database/database-types.ts";
import { findPostgresError, RESTRICT_VIOLATION } from "../../errors/find-postgres-error.ts";
import { brands, fragrances } from "../catalog.schema.ts";
import { buildSearchText } from "./build-search-text.ts";
import { toBrandValues, toFragranceValues, type FragranceDetails } from "./catalog-rows.ts";

type Brand = typeof brands.$inferSelect;
type Fragrance = typeof fragrances.$inferSelect;

export type SeedBrand = Pick<Brand, "id" | "name"> & {
  fragrances: (Pick<Fragrance, "id"> & FragranceDetails)[];
};

type KeptBrand = Pick<Brand, "id" | "name">;

type KeptFragrance = Pick<Fragrance, "id" | "name" | "concentration"> & { brand: Brand["name"] };

async function deleteUnlessUsed(
  tx: DatabaseTransaction,
  remove: (savepoint: DatabaseTransaction) => Promise<unknown>,
) {
  try {
    await tx.transaction(remove);

    return "deleted";
  } catch (error) {
    if (findPostgresError(error)?.code === RESTRICT_VIOLATION) {
      return "kept";
    }

    throw error;
  }
}

async function removeAbsentFragrances(tx: DatabaseTransaction, seedBrands: SeedBrand[]) {
  const seededIds = new Set(seedBrands.flatMap((brand) => brand.fragrances.map(({ id }) => id)));
  const shared = await tx
    .select({
      id: fragrances.id,
      name: fragrances.name,
      concentration: fragrances.concentration,
      brand: brands.name,
    })
    .from(fragrances)
    .innerJoin(brands, eq(brands.id, fragrances.brandId))
    .where(isNull(fragrances.ownerId));
  const kept: KeptFragrance[] = [];

  for (const fragrance of shared.filter(({ id }) => !seededIds.has(id))) {
    const outcome = await deleteUnlessUsed(tx, (savepoint) =>
      savepoint.delete(fragrances).where(eq(fragrances.id, fragrance.id)),
    );

    if (outcome === "kept") {
      kept.push(fragrance);
    }
  }

  return kept;
}

async function removeAbsentBrands(tx: DatabaseTransaction, seedBrands: SeedBrand[]) {
  const seededIds = new Set(seedBrands.map(({ id }) => id));
  const shared = await tx
    .select({ id: brands.id, name: brands.name })
    .from(brands)
    .where(isNull(brands.ownerId));
  const kept: KeptBrand[] = [];

  for (const brand of shared.filter(({ id }) => !seededIds.has(id))) {
    const outcome = await deleteUnlessUsed(tx, (savepoint) =>
      savepoint.delete(brands).where(eq(brands.id, brand.id)),
    );

    if (outcome === "kept") {
      kept.push(brand);
    }
  }

  return kept;
}

async function findRenamedBrands(tx: DatabaseTransaction, seedBrands: SeedBrand[]) {
  const existing = await tx
    .select({ id: brands.id, name: brands.name })
    .from(brands)
    .where(isNull(brands.ownerId));
  const existingNames = new Map(existing.map((brand) => [brand.id, brand.name]));

  return seedBrands
    .filter((brand) => {
      const existingName = existingNames.get(brand.id);

      return existingName !== undefined && existingName !== toBrandValues(null, brand.name).name;
    })
    .map(({ id }) => id);
}

async function upsertBrand(tx: DatabaseTransaction, seedBrand: SeedBrand) {
  const brand = { id: seedBrand.id, ...toBrandValues(null, seedBrand.name) };

  await tx
    .insert(brands)
    .values(brand)
    .onConflictDoUpdate({
      target: brands.id,
      set: { name: brand.name, normalizedName: brand.normalizedName },
    });

  if (seedBrand.fragrances.length === 0) {
    return;
  }

  await tx
    .insert(fragrances)
    .values(
      seedBrand.fragrances.map((fragrance) => ({
        id: fragrance.id,
        ...toFragranceValues(null, brand, fragrance),
      })),
    )
    .onConflictDoUpdate({
      target: fragrances.id,
      set: {
        brandId: sql`excluded.brand_id`,
        name: sql`excluded.name`,
        normalizedName: sql`excluded.normalized_name`,
        concentration: sql`excluded.concentration`,
        searchText: sql`excluded.search_text`,
      },
    });
}

async function rebuildSearchText(tx: DatabaseTransaction, renamedBrandIds: Brand["id"][]) {
  if (renamedBrandIds.length === 0) {
    return;
  }

  const renamed = await tx
    .select({
      id: fragrances.id,
      brandName: brands.name,
      name: fragrances.name,
      concentration: fragrances.concentration,
    })
    .from(fragrances)
    .innerJoin(brands, eq(brands.id, fragrances.brandId))
    .where(inArray(fragrances.brandId, renamedBrandIds));

  for (const fragrance of renamed) {
    await tx
      .update(fragrances)
      .set({ searchText: buildSearchText(fragrance) })
      .where(eq(fragrances.id, fragrance.id));
  }
}

export function seedCatalog(db: Database, seedBrands: SeedBrand[]) {
  return db.transaction(async (tx) => {
    const keptFragrances = await removeAbsentFragrances(tx, seedBrands);
    const renamedBrandIds = await findRenamedBrands(tx, seedBrands);

    for (const seedBrand of seedBrands) {
      await upsertBrand(tx, seedBrand);
    }

    await rebuildSearchText(tx, renamedBrandIds);
    const keptBrands = await removeAbsentBrands(tx, seedBrands);

    return { keptFragrances, keptBrands };
  });
}
