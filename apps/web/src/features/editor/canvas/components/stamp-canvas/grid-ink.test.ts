import { describe, expect, it } from "vitest";
import { getGridInk } from "./grid-ink";

describe("getGridInk", () => {
  it("draws black lines on light backgrounds and white ones on dark backgrounds", () => {
    expect(getGridInk("#f4ead5")).toBe("#000000");
    expect(getGridInk("#9a9a9a")).toBe("#000000");
    expect(getGridInk("#e0458b")).toBe("#ffffff");
    expect(getGridInk("#2e3d78")).toBe("#ffffff");
  });
});
