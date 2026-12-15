import type { Concentration } from "@scend/contracts";

const COMBINING_MARKS = /\p{M}/gu;
const WORD_SEPARATORS = /[^\p{L}\p{N}]+/gu;

const CONCENTRATION_SEARCH_WORDS: Record<Concentration, string> = {
  parfum: "parfum extrait",
  eau_de_parfum: "eau de parfum edp",
  eau_de_toilette: "eau de toilette edt",
  eau_de_cologne: "eau de cologne edc",
  eau_fraiche: "eau fraiche",
  perfume_oil: "perfume oil attar",
  body_mist: "body mist body spray",
  hair_mist: "hair mist",
  solid_perfume: "solid perfume balm",
  unknown: "",
};

export function normalizeSearchText(text: string) {
  return text
    .normalize("NFD")
    .replace(COMBINING_MARKS, "")
    .toLowerCase()
    .replaceAll("&", " and ")
    .replace(WORD_SEPARATORS, " ")
    .trim();
}

export function buildSearchText(brandName: string, name: string, concentration: Concentration) {
  return normalizeSearchText(`${brandName} ${name} ${CONCENTRATION_SEARCH_WORDS[concentration]}`);
}
