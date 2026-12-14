import type { Stamp } from "@scend/contracts";
import { describe, expect, it } from "vitest";
import { searchStamps } from "./search-stamps";

function stamp(id: string, name: string, brandName: string): Stamp {
  return {
    id,
    status: "saved",
    design: {
      backgroundColor: "#ffffff",
      noise: 0,
      edge: { kind: "perforated", size: 10 },
      frame: null,
      photoPlacements: [],
      texts: [],
    },
    thumbnailUrl: "",
    photos: [],
    fragrance: {
      id: `fragrance-${id}`,
      name,
      concentration: "eau_de_parfum",
      brand: { id: `brand-${id}`, name: brandName },
      isPrivate: false,
    },
    createdAt: "2026-10-01T12:00:00.000Z",
    updatedAt: "2026-10-01T12:00:00.000Z",
  };
}

const STAMPS = [
  stamp("baccarat", "Baccarat Rouge 540", "Maison Francis Kurkdjian"),
  stamp("chloe", "Chloé Eau de Parfum", "Chloé"),
  stamp("terre", "Terre d'Hermès", "Hermès"),
  stamp("rouge", "Rouge Hermès", "Hermès"),
  stamp("no5", "N°5", "Chanel"),
];

function names(query: string) {
  return searchStamps(STAMPS, query).map((item) => item.fragrance.name);
}

describe("searchStamps", () => {
  it("finds a fragrance by words from its brand and name in any order, ignoring accents", () => {
    expect(names("rouge kurkdjian")).toEqual(["Baccarat Rouge 540"]);
    expect(names("CHLOE")).toEqual(["Chloé Eau de Parfum"]);
    expect(names("hermes terre")).toEqual(["Terre d'Hermès"]);
    expect(names("rouge")).toEqual(["Rouge Hermès", "Baccarat Rouge 540"]);
  });

  it("ignores punctuation, so n5 finds N°5 and dhermes finds Terre d'Hermès", () => {
    expect(names("n5")).toEqual(["N°5"]);
    expect(names("dhermes")).toEqual(["Terre d'Hermès"]);
  });
});
