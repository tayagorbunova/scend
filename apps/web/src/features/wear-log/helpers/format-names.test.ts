import { describe, expect, it } from "vitest";
import { formatNames } from "./format-names";

describe("formatNames", () => {
  it("lists up to three fragrances in full", () => {
    expect(formatNames(["Santal 33"])).toBe("Santal 33");
    expect(formatNames(["Santal 33", "Oud Wood"])).toBe("Santal 33 and Oud Wood");
    expect(formatNames(["Santal 33", "Oud Wood", "N°5"])).toBe("Santal 33, Oud Wood and N°5");
  });

  it("names two fragrances and counts the rest when a wear has more than three", () => {
    expect(formatNames(["Santal 33", "Oud Wood", "N°5", "J'adore", "Santal 33"])).toBe(
      "Santal 33, Oud Wood and 3 more",
    );
  });
});
