import { describe, expect, it } from "vitest";
import { isLightColour } from "./is-light-colour";

describe("isLightColour", () => {
  it("treats stamps from lightness 0.80 up as light", () => {
    expect(isLightColour("#ffffff")).toBe(true);
    expect(isLightColour("#f3ead8")).toBe(true);
    expect(isLightColour("#f4d6e1")).toBe(true);
    expect(isLightColour("#eebfd0")).toBe(true);
    expect(isLightColour("#f7e27a")).toBe(true);
    expect(isLightColour("#eaa8bf")).toBe(true);
  });

  it("keeps a pink just under 0.80 coloured", () => {
    expect(isLightColour("#eaa7bf")).toBe(false);
    expect(isLightColour("#e9a5bd")).toBe(false);
    expect(isLightColour("#e0458b")).toBe(false);
    expect(isLightColour("#2e3d78")).toBe(false);
  });
});
