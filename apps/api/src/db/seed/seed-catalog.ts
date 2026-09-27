import { readFile } from "node:fs/promises";
import { isDeepStrictEqual } from "node:util";
import { addPrivateFragranceSchema, fragranceNotesSchema } from "@scend/contracts";
import { and, eq, isNull } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { z } from "zod";
import { buildSearchText } from "../../fragrances/build-search-text.ts";
import { normalizeSearchText } from "../../fragrances/normalize-search-text.ts";
import { straightenApostrophes } from "../../fragrances/straighten-apostrophes.ts";
import { loadEnv } from "../../load-env.ts";
import { getDatabaseUrl } from "../database-config.ts";
import { brands, fragrances } from "../schema/index.ts";

const SEED_FILE_URL = new URL("./fragrances.json", import.meta.url);

const seedFragranceSchema = z.object({
  brand: addPrivateFragranceSchema.shape.brandName.transform(straightenApostrophes),
  name: addPrivateFragranceSchema.shape.name.transform(straightenApostrophes),
  concentration: addPrivateFragranceSchema.shape.concentration,
  notes: fragranceNotesSchema,
  sourceUrl: z.url({ protocol: /^https$/ }),
  checkedOn: z.iso.date(),
});

type SeedFragrance = z.infer<typeof seedFragranceSchema>;
type BrandRow = typeof brands.$inferSelect;
type SeedOutcome = "added" | "updated" | "unchanged";

function createDatabase() {
  return drizzle({ connection: getDatabaseUrl() });
}

type Database = ReturnType<typeof createDatabase>;
type DatabaseTransaction = Parameters<Parameters<Database["transaction"]>[0]>[0];

async function readSeedFile() {
  const text = await readFile(SEED_FILE_URL, "utf8");
  const result = z.array(seedFragranceSchema).safeParse(JSON.parse(text));

  if (!result.success) {
    throw new Error(`${SEED_FILE_URL.pathname} is invalid:\n${z.prettifyError(result.error)}`);
  }

  return result.data;
}

function getBrandNames(seedFragrances: SeedFragrance[]) {
  const brandNames = new Map<BrandRow["normalizedName"], BrandRow["name"]>();

  for (const fragrance of seedFragrances) {
    const normalizedName = normalizeSearchText(fragrance.brand);
    const brandName = brandNames.get(normalizedName);

    if (brandName === undefined) {
      brandNames.set(normalizedName, fragrance.brand);
    } else if (brandName !== fragrance.brand) {
      throw new Error(`The brand is written as both "${brandName}" and "${fragrance.brand}"`);
    }
  }

  return brandNames;
}

function checkForDuplicates(seedFragrances: SeedFragrance[]) {
  const keys = new Set<string>();

  for (const fragrance of seedFragrances) {
    const key = [
      normalizeSearchText(fragrance.brand),
      normalizeSearchText(fragrance.name),
      fragrance.concentration,
    ].join("|");

    if (keys.has(key)) {
      throw new Error(
        `${fragrance.brand} ${fragrance.name} (${fragrance.concentration}) appears more than once`,
      );
    }

    keys.add(key);
  }
}

async function seedBrand(tx: DatabaseTransaction, name: BrandRow["name"]) {
  const normalizedName = normalizeSearchText(name);

  const [existing] = await tx
    .select()
    .from(brands)
    .where(and(isNull(brands.ownerId), eq(brands.normalizedName, normalizedName)));

  if (!existing) {
    const [added] = await tx
      .insert(brands)
      .values({ name, normalizedName })
      .returning({ id: brands.id });

    return { id: added.id, outcome: "added" as const };
  }

  if (existing.name === name) {
    return { id: existing.id, outcome: "unchanged" as const };
  }

  await tx.update(brands).set({ name }).where(eq(brands.id, existing.id));

  return { id: existing.id, outcome: "updated" as const };
}

async function seedFragrance(
  tx: DatabaseTransaction,
  brandId: BrandRow["id"],
  fragrance: SeedFragrance,
): Promise<SeedOutcome> {
  const normalizedName = normalizeSearchText(fragrance.name);

  const facts = {
    name: fragrance.name,
    searchText: buildSearchText({
      brandName: fragrance.brand,
      name: fragrance.name,
      concentration: fragrance.concentration,
    }),
    notes: fragrance.notes,
    sourceUrl: fragrance.sourceUrl,
    checkedOn: fragrance.checkedOn,
  };

  const [existing] = await tx
    .select()
    .from(fragrances)
    .where(
      and(
        isNull(fragrances.ownerId),
        eq(fragrances.brandId, brandId),
        eq(fragrances.normalizedName, normalizedName),
        eq(fragrances.concentration, fragrance.concentration),
      ),
    );

  if (!existing) {
    await tx
      .insert(fragrances)
      .values({ ...facts, brandId, normalizedName, concentration: fragrance.concentration });

    return "added";
  }

  const existingFacts = {
    name: existing.name,
    searchText: existing.searchText,
    notes: existing.notes,
    sourceUrl: existing.sourceUrl,
    checkedOn: existing.checkedOn,
  };

  if (isDeepStrictEqual(existingFacts, facts)) {
    return "unchanged";
  }

  await tx.update(fragrances).set(facts).where(eq(fragrances.id, existing.id));

  return "updated";
}

function describeOutcomes(outcomes: SeedOutcome[]) {
  const count = (outcome: SeedOutcome) => outcomes.filter((item) => item === outcome).length;

  return `${count("added")} added, ${count("updated")} updated, ${count("unchanged")} unchanged`;
}

async function seedCatalog() {
  loadEnv();

  const seedFragrances = await readSeedFile();
  const brandNames = getBrandNames(seedFragrances);

  checkForDuplicates(seedFragrances);

  const db = createDatabase();

  try {
    await db.transaction(async (tx) => {
      const brandIds = new Map<BrandRow["normalizedName"], BrandRow["id"]>();
      const brandOutcomes: SeedOutcome[] = [];
      const fragranceOutcomes: SeedOutcome[] = [];

      for (const [normalizedName, name] of brandNames) {
        const { id, outcome } = await seedBrand(tx, name);

        brandIds.set(normalizedName, id);
        brandOutcomes.push(outcome);
      }

      for (const fragrance of seedFragrances) {
        const brandId = brandIds.get(normalizeSearchText(fragrance.brand));

        if (!brandId) {
          throw new Error(`No brand was seeded for ${fragrance.brand}`);
        }

        fragranceOutcomes.push(await seedFragrance(tx, brandId, fragrance));
      }

      console.log(`Brands: ${describeOutcomes(brandOutcomes)}`);
      console.log(`Perfumes: ${describeOutcomes(fragranceOutcomes)}`);
    });
  } finally {
    await db.$client.end();
  }
}

await seedCatalog();
