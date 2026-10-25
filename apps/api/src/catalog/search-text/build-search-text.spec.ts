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

  it("adds no search words for an unknown concentration", () => {
    const searchText = buildSearchText({
      brandName: "Le Labo",
      name: "Santal 33",
      concentration: "unknown",
    });

    expect(searchText).toBe("le labo santal 33");
  });
});
