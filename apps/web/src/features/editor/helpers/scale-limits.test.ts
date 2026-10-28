import { MAX_FONT_SIZE, MAX_PHOTO_SCALE, MIN_TEXT_SCALE } from "@scend/contracts";
import { describe, expect, it } from "vitest";
import {
  clampScale,
  getPhotoScaleLimits,
  getTextScaleLimits,
  isWithinScaleLimits,
} from "./scale-limits";

describe("getTextScaleLimits", () => {
  it("allows a text between the minimum scale and the largest rendered font size", () => {
    expect(getTextScaleLimits(40)).toEqual({ min: MIN_TEXT_SCALE, max: MAX_FONT_SIZE / 40 });
  });
});

describe("getPhotoScaleLimits", () => {
  it("keeps the photo's shorter side at least 20 stamp units and caps it at the API's largest scale", () => {
    expect(getPhotoScaleLimits({ width: 200, height: 400 })).toEqual({
      min: 20 / 200,
      max: MAX_PHOTO_SCALE,
    });
  });
});

describe("clampScale and isWithinScaleLimits", () => {
  const limits = { min: 0.25, max: 5 };

  it("brings a scale back within the limits, the same for keyboard and pointer", () => {
    expect(clampScale(0.1, limits)).toBe(0.25);
    expect(clampScale(9, limits)).toBe(5);
    expect(clampScale(2, limits)).toBe(2);
  });

  it("tells the transformer whether a dragged size stays within the limits", () => {
    expect(isWithinScaleLimits(2, limits)).toBe(true);
    expect(isWithinScaleLimits(5, limits)).toBe(true);
    expect(isWithinScaleLimits(5.01, limits)).toBe(false);
    expect(isWithinScaleLimits(0.2, limits)).toBe(false);
  });
});
