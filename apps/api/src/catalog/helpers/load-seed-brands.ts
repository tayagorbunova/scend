import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { CONCENTRATIONS, FRAGRANCE_TEXT_MAX_LENGTH } from "@scend/contracts";
import { z } from "zod";
import { checkSeedBrands } from "./check-seed-brands.ts";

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

async function readBrandFile(filePath: string) {
  const result = brandFileSchema.safeParse(JSON.parse(await readFile(filePath, "utf8")));

  if (!result.success) {
    throw new Error(`${filePath} is invalid:\n${z.prettifyError(result.error)}`);
  }

  return result.data;
}

export async function loadSeedBrands(catalogDir: string) {
  const brandsDir = join(catalogDir, "brands");
  const fileNames = (await readdir(brandsDir)).filter((name) => name.endsWith(".json"));

  if (fileNames.length === 0) {
    throw new Error(`${brandsDir} has no brand files`);
  }

  const seedBrands = await Promise.all(
    fileNames.map((fileName) => readBrandFile(join(brandsDir, fileName))),
  );
  const problems = checkSeedBrands(seedBrands);

  if (problems.length > 0) {
    throw new Error(`The seed has ${problems.length} problems:\n${problems.join("\n")}`);
  }

  return seedBrands;
}
