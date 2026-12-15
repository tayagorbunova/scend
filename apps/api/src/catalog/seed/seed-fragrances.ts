import { readdir, readFile } from "node:fs/promises";
import { CONCENTRATIONS, FRAGRANCE_TEXT_MAX_LENGTH } from "@scend/contracts";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { z } from "zod";
import { parseDatabaseUrl } from "../../config/config.ts";
import { normalizeSearchText } from "../helpers/normalize-search-text.ts";
import { seedCatalog, type SeedBrand } from "../helpers/seed-catalog.ts";

const BRANDS_FOLDER_URL = new URL("./brands/", import.meta.url);

const seedTextSchema = z.string().trim().min(1).max(FRAGRANCE_TEXT_MAX_LENGTH);

const brandFileSchema = z.object({
  id: z.uuid(),
  name: seedTextSchema,
  fragrances: z.array(
    z.object({
      id: z.uuid(),
      name: seedTextSchema,
      concentration: z.enum(CONCENTRATIONS),
    }),
  ),
});

async function readBrandFile(fileName: string) {
  const fileUrl = new URL(fileName, BRANDS_FOLDER_URL);
  const result = brandFileSchema.safeParse(JSON.parse(await readFile(fileUrl, "utf8")));

  if (!result.success) {
    throw new Error(`${fileUrl.pathname} is invalid:\n${z.prettifyError(result.error)}`);
  }

  return result.data;
}

async function readBrandFiles() {
  const fileNames = await readdir(BRANDS_FOLDER_URL);

  return Promise.all(fileNames.filter((name) => name.endsWith(".json")).map(readBrandFile));
}

function assertConsistentSeed(seedBrands: SeedBrand[]) {
  const ids = new Set<string>();
  const brandNames = new Set<string>();

  for (const brand of seedBrands) {
    const normalizedBrand = normalizeSearchText(brand.name);
    const fragranceKeys = new Set<string>();

    if (brandNames.has(normalizedBrand)) {
      throw new Error(`Two files are for the brand ${brand.name}`);
    }

    for (const { id } of [brand, ...brand.fragrances]) {
      if (ids.has(id)) {
        throw new Error(`The id ${id} appears twice`);
      }

      ids.add(id);
    }

    for (const fragrance of brand.fragrances) {
      const key = `${normalizeSearchText(fragrance.name)}|${fragrance.concentration}`;

      if (fragranceKeys.has(key)) {
        throw new Error(
          `${brand.name} ${fragrance.name} (${fragrance.concentration}) appears twice`,
        );
      }

      fragranceKeys.add(key);
    }

    brandNames.add(normalizedBrand);
  }
}

const seedBrands = await readBrandFiles();

assertConsistentSeed(seedBrands);

const pool = new Pool({ connectionString: parseDatabaseUrl(process.env) });

try {
  const { keptFragrances, keptBrands } = await seedCatalog(drizzle({ client: pool }), seedBrands);
  const fragranceCount = seedBrands.reduce((count, brand) => count + brand.fragrances.length, 0);

  console.log(`Seeded ${fragranceCount} fragrances from ${seedBrands.length} brands.`);

  for (const fragrance of keptFragrances) {
    console.log(
      `Kept ${fragrance.brand} ${fragrance.name} (${fragrance.concentration}), removed from the seed: a stamp uses it.`,
    );
  }

  for (const brand of keptBrands) {
    console.log(`Kept the brand ${brand.name}, removed from the seed: fragrances still use it.`);
  }
} finally {
  await pool.end();
}
