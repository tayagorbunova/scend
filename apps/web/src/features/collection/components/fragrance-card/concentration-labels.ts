import type { Concentration } from "@scend/contracts";

export const CONCENTRATION_LABELS: Record<Exclude<Concentration, "unknown">, string> = {
  parfum: "Parfum / Extrait de Parfum",
  eau_de_parfum: "Eau de Parfum",
  eau_de_toilette: "Eau de Toilette",
  eau_de_cologne: "Eau de Cologne",
  eau_fraiche: "Eau Fraîche",
  perfume_oil: "Perfume Oil / Attar",
  body_mist: "Body Mist / Body Spray",
  hair_mist: "Hair Mist",
  solid_perfume: "Solid Perfume",
};
