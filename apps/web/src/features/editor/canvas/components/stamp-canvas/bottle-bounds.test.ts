import { describe, expect, it } from "vitest";
import { findBottleBounds } from "./bottle-bounds";

function makePixels(width: number, height: number) {
  return { width, height, data: new Uint8ClampedArray(width * height * 4) };
}

function setAlpha(pixels: ReturnType<typeof makePixels>, x: number, y: number, alpha: number) {
  pixels.data[(y * pixels.width + x) * 4 + 3] = alpha;
}

describe("findBottleBounds", () => {
  it("finds a bottle's visible edges, ignoring nearly see-through pixels", () => {
    const pixels = makePixels(10, 10);

    setAlpha(pixels, 2, 3, 255);
    setAlpha(pixels, 5, 8, 255);
    setAlpha(pixels, 0, 0, 20);

    expect(findBottleBounds(pixels)).toEqual({ left: 0.2, top: 0.3, right: 0.6, bottom: 0.9 });
  });

  it("treats a fully see-through photo as the whole image", () => {
    expect(findBottleBounds(makePixels(10, 10))).toEqual({ left: 0, top: 0, right: 1, bottom: 1 });
  });
});
