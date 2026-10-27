import { describe, expect, it } from "vitest";
import { getShrinkSize, getShrunkType, isWorthUploading } from "./shrink-plan";

describe("getShrinkSize", () => {
  it("leaves a photo that already fits within 2048 px", () => {
    expect(getShrinkSize({ width: 2048, height: 1536 })).toBeNull();
  });

  it("shrinks the long side to 2048 px, keeping the proportions", () => {
    expect(getShrinkSize({ width: 3000, height: 4000 })).toEqual({ width: 1536, height: 2048 });
  });
});

describe("getShrunkType", () => {
  it("keeps transparency by turning PNG and WebP into PNG", () => {
    expect(getShrunkType("image/png")).toBe("image/png");
    expect(getShrunkType("image/webp")).toBe("image/png");
  });

  it("turns everything else into JPEG", () => {
    expect(getShrunkType("image/jpeg")).toBe("image/jpeg");
  });
});

describe("isWorthUploading", () => {
  it("keeps the original when the shrunk file isn't smaller", () => {
    expect(isWorthUploading(1000, 1000)).toBe(false);
    expect(isWorthUploading(1000, 999)).toBe(true);
  });
});
