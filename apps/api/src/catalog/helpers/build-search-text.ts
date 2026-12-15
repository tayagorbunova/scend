import type { Concentration } from "@scend/contracts";
import { normalizeSearchText } from "./normalize-search-text.ts";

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

type SearchableFields = {
  brandName: string;
  name: string;
  concentration: Concentration;
};

export function buildSearchText({ brandName, name, concentration }: SearchableFields) {
  return normalizeSearchText(`${brandName} ${name} ${CONCENTRATION_SEARCH_WORDS[concentration]}`);
}
