import { describe, expect, it } from "vitest";
import { isCanvasReady } from "./is-canvas-ready";

describe("isCanvasReady", () => {
  it("waits for the font and the photo before the canvas replaces the thumbnail", () => {
    expect(isCanvasReady({ font: "loading", photo: null })).toBe(false);
    expect(isCanvasReady({ font: "ready", photo: "loading" })).toBe(false);
    expect(isCanvasReady({ font: "ready", photo: "ready" })).toBe(true);
    expect(isCanvasReady({ font: "ready", photo: null })).toBe(true);
  });

  it("shows the canvas once loading has finished, even if the font or photo failed", () => {
    expect(isCanvasReady({ font: "error", photo: null })).toBe(true);
    expect(isCanvasReady({ font: "ready", photo: "error" })).toBe(true);
  });
});
