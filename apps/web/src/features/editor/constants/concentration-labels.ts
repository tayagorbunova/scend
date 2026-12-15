import type { Concentration } from "@scend/contracts";

export const CONCENTRATION_LABELS: Record<Concentration, string> = {
  parfum: "Parfum / Extrait de Parfum",
  eau_de_parfum: "Eau de Parfum (EDP)",
  eau_de_toilette: "Eau de Toilette (EDT)",
  eau_de_cologne: "Eau de Cologne (EDC)",
  eau_fraiche: "Eau Fraîche",
  perfume_oil: "Perfume Oil / Attar",
  body_mist: "Body Mist / Body Spray",
  hair_mist: "Hair Mist",
  solid_perfume: "Solid Perfume",
  unknown: "Unknown / Not specified",
};
