import { describe, expect, it } from "vitest";
import { normalizeSearchText } from "./normalize-search-text.ts";

describe("normalizeSearchText", () => {
  it("lowercases text", () => {
    expect(normalizeSearchText("TOM FORD")).toBe("tom ford");
  });

  it("removes accents", () => {
    expect(normalizeSearchText("Ombré  Leather")).toBe("ombre leather");
  });

  it("turns punctuation into spaces", () => {
    expect(normalizeSearchText("Terre d'Hermès")).toBe("terre d hermes");
    expect(normalizeSearchText("J’Adore")).toBe("j adore");
    expect(normalizeSearchText("N°5")).toBe("n 5");
  });

  it('turns "&" into "and"', () => {
    expect(normalizeSearchText("Wood Sage & Sea Salt")).toBe("wood sage and sea salt");
    expect(normalizeSearchText("Dolce&Gabbana")).toBe("dolce and gabbana");
  });

  it("collapses leading, trailing and repeated spaces", () => {
    expect(normalizeSearchText("  Oud   Wood \n")).toBe("oud wood");
  });

  it("returns an empty string for text without letters or numbers", () => {
    expect(normalizeSearchText(" !?. ")).toBe("");
  });
});
