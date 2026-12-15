import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadSeedBrands } from "./load-seed-brands.ts";

async function catalogWith(brandFiles: Record<string, unknown>) {
  const catalogDir = await mkdtemp(join(tmpdir(), "catalog-"));
  await mkdir(join(catalogDir, "brands"));

  for (const [fileName, brand] of Object.entries(brandFiles)) {
    await writeFile(join(catalogDir, "brands", fileName), JSON.stringify(brand));
  }

  return catalogDir;
}

describe("loadSeedBrands", () => {
  it("loads the brand files from the catalog folder", async () => {
    const catalogDir = await catalogWith({
      "valentino.json": {
        id: "8a4f4c55-5b8e-4f0c-9c8b-6f3c1f0e2a10",
        name: "Valentino",
        fragrances: [
          {
            id: "0d2b7e3a-1c5f-4e8a-9b6d-000000000001",
            name: "Voce Viva",
            concentration: "eau_de_parfum",
          },
        ],
      },
    });

    const seedBrands = await loadSeedBrands(catalogDir);

    expect(seedBrands.map((brand) => brand.name)).toEqual(["Valentino"]);
  });

  it("refuses a catalog folder with no brand files, so a wrong folder can't empty the catalog", async () => {
    const catalogDir = await catalogWith({});

    await expect(loadSeedBrands(catalogDir)).rejects.toThrow("no brand files");
  });
});
