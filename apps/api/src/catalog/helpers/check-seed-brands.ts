import type { Concentration } from "@scend/contracts";
import { normalizeSearchText } from "./normalize-search-text.ts";
import type { SeedBrand } from "./seed-catalog.ts";

const OWN_CONCENTRATION_WORDS: Record<Concentration, string[]> = {
  parfum: ["extrait de parfum", "pure perfume", "extrait", "parfum"],
  eau_de_parfum: ["eau de parfum", "edp"],
  eau_de_toilette: ["eau de toilette", "edt"],
  eau_de_cologne: ["eau de cologne", "cologne", "edc"],
  eau_fraiche: ["eau fraiche"],
  perfume_oil: ["perfume oil", "attar", "oil"],
  body_mist: ["hair and body mist", "body mist", "body spray", "fragrance mist"],
  hair_mist: ["hair mist"],
  solid_perfume: ["solid perfume", "perfume balm", "solid"],
  unknown: [],
};

const LEFT_OUT_PRODUCT_WORDS = [
  "gift set",
  "gift sets",
  "coffret",
  "discovery set",
  "discovery sets",
  "travel set",
  "travel size",
  "travel spray",
  "mini",
  "minis",
  "miniature",
  "miniatures",
  "refill",
  "refills",
  "sample",
  "samples",
];

type SeedFragrance = SeedBrand["fragrances"][number];

function hasPhrase(normalizedName: string, phrase: string) {
  return ` ${normalizedName} `.includes(` ${phrase} `);
}

function removePhrases(normalizedName: string, phrases: string[]) {
  return phrases.reduce(
    (name, phrase) => ` ${name} `.replaceAll(` ${phrase} `, " ").trim(),
    normalizedName,
  );
}

function fragranceKey(normalizedName: string, concentration: Concentration) {
  return `${normalizedName}|${concentration}`;
}

function namesOwnConcentration(fragrance: SeedFragrance, existingKeys: Set<string>) {
  const name = normalizeSearchText(fragrance.name);
  const shortened = removePhrases(name, OWN_CONCENTRATION_WORDS[fragrance.concentration]);

  return (
    shortened !== name &&
    shortened !== "" &&
    !existingKeys.has(fragranceKey(shortened, fragrance.concentration))
  );
}

function findFragranceProblems(brand: SeedBrand) {
  const existingKeys = new Set(
    brand.fragrances.map((fragrance) =>
      fragranceKey(normalizeSearchText(fragrance.name), fragrance.concentration),
    ),
  );
  const seenKeys = new Set<string>();
  const problems: string[] = [];

  for (const fragrance of brand.fragrances) {
    const label = `${brand.name} "${fragrance.name}" (${fragrance.concentration})`;
    const name = normalizeSearchText(fragrance.name);
    const key = fragranceKey(name, fragrance.concentration);

    if (seenKeys.has(key)) {
      problems.push(`${label} appears twice`);
    }

    seenKeys.add(key);

    if (namesOwnConcentration(fragrance, existingKeys)) {
      problems.push(`${label} names its own concentration`);
    }

    if (LEFT_OUT_PRODUCT_WORDS.some((phrase) => hasPhrase(name, phrase))) {
      problems.push(`${label} is a gift set, mini, travel size or refill`);
    }
  }

  return problems;
}

export function checkSeedBrands(seedBrands: SeedBrand[]) {
  const ids = new Set<string>();
  const brandNames = new Set<string>();
  const problems: string[] = [];

  for (const brand of seedBrands) {
    const normalizedBrand = normalizeSearchText(brand.name);

    if (brandNames.has(normalizedBrand)) {
      problems.push(`Two files are for the brand ${brand.name}`);
    }

    brandNames.add(normalizedBrand);

    for (const { id } of [brand, ...brand.fragrances]) {
      if (ids.has(id)) {
        problems.push(`The id ${id} appears twice`);
      }

      ids.add(id);
    }

    problems.push(...findFragranceProblems(brand));
  }

  return problems;
}
