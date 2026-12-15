import { readdir, readFile } from "node:fs/promises";
import { CONCENTRATIONS, FRAGRANCE_TEXT_MAX_LENGTH } from "@scend/contracts";
import { z } from "zod";
import { checkSeedBrands } from "./check-seed-brands.ts";

const BRANDS_FOLDER_URL = new URL("../seed/brands/", import.meta.url);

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

export async function loadSeedBrands() {
  const fileNames = await readdir(BRANDS_FOLDER_URL);
  const seedBrands = await Promise.all(
    fileNames.filter((name) => name.endsWith(".json")).map(readBrandFile),
  );
  const problems = checkSeedBrands(seedBrands);

  if (problems.length > 0) {
    throw new Error(`The seed has ${problems.length} problems:\n${problems.join("\n")}`);
  }

  return seedBrands;
}
