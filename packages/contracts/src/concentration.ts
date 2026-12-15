export const CONCENTRATIONS = [
  "parfum",
  "eau_de_parfum",
  "eau_de_toilette",
  "eau_de_cologne",
  "eau_fraiche",
  "perfume_oil",
  "body_mist",
  "hair_mist",
  "solid_perfume",
  "unknown",
] as const;

export type Concentration = (typeof CONCENTRATIONS)[number];
