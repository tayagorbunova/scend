import { describe, expect, it } from "vitest";
import { getFittedPhotoSize } from "./fit-photo";

describe("getFittedPhotoSize", () => {
  it("fits a tall photo within 70% of the 600-unit stamp height, keeping its proportions", () => {
    const size = getFittedPhotoSize({ width: 300, height: 1200 });

    expect(size.width).toBeCloseTo(105);
    expect(size.height).toBeCloseTo(420);
  });

  it("fits a wide photo within 70% of the 420-unit stamp width", () => {
    const size = getFittedPhotoSize({ width: 2000, height: 1000 });

    expect(size.width).toBeCloseTo(294);
    expect(size.height).toBeCloseTo(147);
  });
});
