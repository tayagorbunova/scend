import { describe, expect, it } from "vitest";
import { checkSeedBrands } from "./check-seed-brands.ts";
import type { SeedBrand } from "./seed-catalog.ts";

function brandWith(
  fragrances: Pick<SeedBrand["fragrances"][number], "name" | "concentration">[],
): SeedBrand {
  return {
    id: "8a4f4c55-5b8e-4f0c-9c8b-6f3c1f0e2a10",
    name: "Valentino",
    fragrances: fragrances.map((fragrance, index) => ({
      id: `0d2b7e3a-1c5f-4e8a-9b6d-00000000000${index}`,
      ...fragrance,
    })),
  };
}

describe("checkSeedBrands", () => {
  it("flags a name that repeats its own concentration", () => {
    const problems = checkSeedBrands([
      brandWith([
        { name: "Born in Roma Donna Eau de Parfum Intense", concentration: "eau_de_parfum" },
      ]),
    ]);

    expect(problems).toEqual([
      'Valentino "Born in Roma Donna Eau de Parfum Intense" (eau_de_parfum) names its own concentration',
    ]);
  });

  it("allows a concentration word that keeps two entries of the same concentration apart", () => {
    const problems = checkSeedBrands([
      brandWith([
        { name: "Sauvage", concentration: "parfum" },
        { name: "Sauvage Extrait", concentration: "parfum" },
      ]),
    ]);

    expect(problems).toEqual([]);
  });

  it("allows a concentration word that names another concentration, as in Sunday Cologne", () => {
    const problems = checkSeedBrands([
      brandWith([{ name: "Sunday Cologne", concentration: "eau_de_parfum" }]),
    ]);

    expect(problems).toEqual([]);
  });

  it("allows a name made only of concentration words, as in Chanel's Eau de Cologne", () => {
    const problems = checkSeedBrands([
      brandWith([{ name: "Eau de Cologne", concentration: "eau_de_cologne" }]),
    ]);

    expect(problems).toEqual([]);
  });

  it("flags gift sets, travel sizes and refills, which the catalog leaves out", () => {
    const problems = checkSeedBrands([
      brandWith([
        { name: "Voce Viva Gift Set", concentration: "eau_de_parfum" },
        { name: "Uomo Travel Spray", concentration: "eau_de_toilette" },
        { name: "Donna Refill", concentration: "eau_de_parfum" },
      ]),
    ]);

    expect(problems).toEqual([
      'Valentino "Voce Viva Gift Set" (eau_de_parfum) is a gift set, mini, travel size or refill',
      'Valentino "Uomo Travel Spray" (eau_de_toilette) is a gift set, mini, travel size or refill',
      'Valentino "Donna Refill" (eau_de_parfum) is a gift set, mini, travel size or refill',
    ]);
  });

  it("flags the same name and concentration twice, ignoring accents and case", () => {
    const problems = checkSeedBrands([
      brandWith([
        { name: "Voce Viva", concentration: "eau_de_parfum" },
        { name: "VOCE VÍVA", concentration: "eau_de_parfum" },
      ]),
    ]);

    expect(problems).toEqual(['Valentino "VOCE VÍVA" (eau_de_parfum) appears twice']);
  });

  it("flags plural and sample forms of left-out products", () => {
    const problems = checkSeedBrands([
      brandWith([
        { name: "Born in Roma Minis", concentration: "eau_de_parfum" },
        { name: "Voce Viva Sample", concentration: "eau_de_parfum" },
      ]),
    ]);

    expect(problems).toEqual([
      'Valentino "Born in Roma Minis" (eau_de_parfum) is a gift set, mini, travel size or refill',
      'Valentino "Voce Viva Sample" (eau_de_parfum) is a gift set, mini, travel size or refill',
    ]);
  });

  it("flags the research skill's short words for a concentration, like oil and solid", () => {
    const problems = checkSeedBrands([
      brandWith([
        { name: "Rose Oil", concentration: "perfume_oil" },
        { name: "Voce Viva Solid", concentration: "solid_perfume" },
      ]),
    ]);

    expect(problems).toEqual([
      'Valentino "Rose Oil" (perfume_oil) names its own concentration',
      'Valentino "Voce Viva Solid" (solid_perfume) names its own concentration',
    ]);
  });

  it("flags an id used twice, which would make the seed overwrite one fragrance with another", () => {
    const problems = checkSeedBrands([
      {
        id: "8a4f4c55-5b8e-4f0c-9c8b-6f3c1f0e2a10",
        name: "Valentino",
        fragrances: [
          {
            id: "0d2b7e3a-1c5f-4e8a-9b6d-000000000001",
            name: "Voce Viva",
            concentration: "eau_de_parfum",
          },
          {
            id: "0d2b7e3a-1c5f-4e8a-9b6d-000000000001",
            name: "Donna",
            concentration: "eau_de_parfum",
          },
        ],
      },
    ]);

    expect(problems).toEqual(["The id 0d2b7e3a-1c5f-4e8a-9b6d-000000000001 appears twice"]);
  });

  it("flags two files for the same brand, even when spelled differently", () => {
    const problems = checkSeedBrands([
      { id: "8a4f4c55-5b8e-4f0c-9c8b-6f3c1f0e2a10", name: "Lancôme", fragrances: [] },
      { id: "5c0e7b1a-2d3f-4a6b-8c9d-1e2f3a4b5c6d", name: "Lancome", fragrances: [] },
    ]);

    expect(problems).toEqual(["Two files are for the brand Lancome"]);
  });
});
