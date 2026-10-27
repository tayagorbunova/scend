import { readFile } from "node:fs/promises";
import { CONCENTRATIONS, FRAGRANCE_TEXT_MAX_LENGTH } from "@scend/contracts";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { z } from "zod";
// Node runs this file without a build, and its type stripping can't handle the decorators in the config index.
import { parseDatabaseUrl } from "../../config/config.ts";
import { normalizeSearchText } from "../helpers/normalize-search-text.ts";
import {
  upsertSharedFragrances,
  type SharedFragrance,
} from "../helpers/upsert-shared-fragrances.ts";

const SEED_FILE_URL = new URL("./fragrances.json", import.meta.url);

const seedFileSchema = z.array(
  z.object({
    brand: z.string().trim().min(1).max(FRAGRANCE_TEXT_MAX_LENGTH),
    name: z.string().trim().min(1).max(FRAGRANCE_TEXT_MAX_LENGTH),
    concentration: z.enum(CONCENTRATIONS),
  }),
);

async function readSeedFile() {
  const result = seedFileSchema.safeParse(JSON.parse(await readFile(SEED_FILE_URL, "utf8")));

  if (!result.success) {
    throw new Error(`${SEED_FILE_URL.pathname} is invalid:\n${z.prettifyError(result.error)}`);
  }

  return result.data;
}

function assertConsistentSeed(sharedFragrances: SharedFragrance[]) {
  const brandSpellings = new Map<string, string>();
  const fragranceKeys = new Set<string>();

  for (const fragrance of sharedFragrances) {
    const normalizedBrand = normalizeSearchText(fragrance.brand);
    const spelling = brandSpellings.get(normalizedBrand) ?? fragrance.brand;
    const key = [
      normalizedBrand,
      normalizeSearchText(fragrance.name),
      fragrance.concentration,
    ].join("|");

    if (spelling !== fragrance.brand) {
      throw new Error(`The brand is written as both "${spelling}" and "${fragrance.brand}"`);
    }

    if (fragranceKeys.has(key)) {
      throw new Error(
        `${fragrance.brand} ${fragrance.name} (${fragrance.concentration}) appears twice`,
      );
    }

    brandSpellings.set(normalizedBrand, fragrance.brand);
    fragranceKeys.add(key);
  }
}

const sharedFragrances = await readSeedFile();

assertConsistentSeed(sharedFragrances);

const pool = new Pool({ connectionString: parseDatabaseUrl(process.env) });

try {
  await upsertSharedFragrances(drizzle({ client: pool }), sharedFragrances);

  console.log(`Seeded ${sharedFragrances.length} fragrances.`);
} finally {
  await pool.end();
}
