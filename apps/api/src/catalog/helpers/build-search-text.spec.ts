import { describe, expect, it } from "vitest";
import { buildSearchText } from "./build-search-text.ts";

describe("buildSearchText", () => {
  it("joins the brand, the name and the concentration's search words", () => {
    const searchText = buildSearchText({
      brandName: "Dior",
      name: "Sauvage",
      concentration: "eau_de_toilette",
    });

    expect(searchText).toBe("dior sauvage eau de toilette edt");
  });

  it("normalizes the brand and the name", () => {
    const searchText = buildSearchText({
      brandName: "Hermès",
      name: "Terre d'Hermès",
      concentration: "parfum",
    });

    expect(searchText).toBe("hermes terre d hermes parfum extrait");
  });

  it("calls a hair mist a hair mist, so a body mist search leaves it out", () => {
    const searchText = buildSearchText({
      brandName: "Maison Francis Kurkdjian",
      name: "Baccarat Rouge 540",
      concentration: "hair_mist",
    });

    expect(searchText).toBe("maison francis kurkdjian baccarat rouge 540 hair mist");
  });

  it("finds a solid perfume by the words solid perfume or balm", () => {
    const searchText = buildSearchText({
      brandName: "Givenchy",
      name: "L'Interdit",
      concentration: "solid_perfume",
    });

    expect(searchText).toBe("givenchy l interdit solid perfume balm");
  });

  it("adds no search words for an unknown concentration", () => {
    const searchText = buildSearchText({
      brandName: "Le Labo",
      name: "Santal 33",
      concentration: "unknown",
    });

    expect(searchText).toBe("le labo santal 33");
  });
});
