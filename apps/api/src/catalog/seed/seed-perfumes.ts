import { readFile } from "node:fs/promises";
import { CONCENTRATIONS, PERFUME_TEXT_MAX_LENGTH } from "@scend/contracts";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { z } from "zod";
// Node runs this file without a build, and its type stripping can't handle the decorators in the config index.
import { parseConfig } from "../../config/config.ts";
import { normalizeSearchText } from "../normalize-search-text.ts";
import { upsertSharedPerfumes, type SharedPerfume } from "../upsert-shared-perfumes.ts";

const SEED_FILE_URL = new URL("./perfumes.json", import.meta.url);

const seedFileSchema = z.array(
  z.object({
    brand: z.string().trim().min(1).max(PERFUME_TEXT_MAX_LENGTH),
    name: z.string().trim().min(1).max(PERFUME_TEXT_MAX_LENGTH),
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

function assertConsistentSeed(sharedPerfumes: SharedPerfume[]) {
  const brandSpellings = new Map<string, string>();
  const perfumeKeys = new Set<string>();

  for (const perfume of sharedPerfumes) {
    const normalizedBrand = normalizeSearchText(perfume.brand);
    const spelling = brandSpellings.get(normalizedBrand) ?? perfume.brand;
    const key = [normalizedBrand, normalizeSearchText(perfume.name), perfume.concentration].join(
      "|",
    );

    if (spelling !== perfume.brand) {
      throw new Error(`The brand is written as both "${spelling}" and "${perfume.brand}"`);
    }

    if (perfumeKeys.has(key)) {
      throw new Error(`${perfume.brand} ${perfume.name} (${perfume.concentration}) appears twice`);
    }

    brandSpellings.set(normalizedBrand, perfume.brand);
    perfumeKeys.add(key);
  }
}

const sharedPerfumes = await readSeedFile();

assertConsistentSeed(sharedPerfumes);

const pool = new Pool({ connectionString: parseConfig(process.env).database.url });

try {
  await upsertSharedPerfumes(drizzle({ client: pool }), sharedPerfumes);

  console.log(`Seeded ${sharedPerfumes.length} perfumes.`);
} finally {
  await pool.end();
}
