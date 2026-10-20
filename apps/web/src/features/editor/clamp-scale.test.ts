import { MAX_FONT_SIZE, MAX_PHOTO_SCALE, MIN_TEXT_SCALE } from "@scend/contracts";
import { describe, expect, it } from "vitest";
import { clampPhotoScale, clampTextScale } from "./clamp-scale";

describe("clampTextScale", () => {
  it("keeps a scale between the minimum and the largest rendered font size", () => {
    expect(clampTextScale(24, 2)).toBe(2);
    expect(clampTextScale(24, 0.1)).toBe(MIN_TEXT_SCALE);
    expect(clampTextScale(40, 10)).toBe(MAX_FONT_SIZE / 40);
  });
});

describe("clampPhotoScale", () => {
  const fittedSize = { width: 200, height: 400 };

  it("keeps the photo's shorter side at least 20 stamp units, the same limit for mouse and keyboard", () => {
    expect(clampPhotoScale(fittedSize, 0.05)).toBe(20 / 200);
  });

  it("caps the photo at the largest scale the API accepts", () => {
    expect(clampPhotoScale(fittedSize, 9)).toBe(MAX_PHOTO_SCALE);
  });

  it("leaves a scale within the limits unchanged", () => {
    expect(clampPhotoScale(fittedSize, 1.5)).toBe(1.5);
  });
});
