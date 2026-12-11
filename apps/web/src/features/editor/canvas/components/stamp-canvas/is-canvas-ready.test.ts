import { describe, expect, it } from "vitest";
import { isCanvasReady } from "./is-canvas-ready";

describe("isCanvasReady", () => {
  it("waits for the font and every image before the canvas replaces the thumbnail", () => {
    expect(isCanvasReady({ font: "loading", photos: [] })).toBe(false);
    expect(isCanvasReady({ font: "ready", photos: ["ready", "loading"] })).toBe(false);
    expect(isCanvasReady({ font: "ready", photos: ["ready", "ready"] })).toBe(true);
    expect(isCanvasReady({ font: "ready", photos: [] })).toBe(true);
  });

  it("shows the canvas once loading has finished, even if the font or an image failed", () => {
    expect(isCanvasReady({ font: "error", photos: [] })).toBe(true);
    expect(isCanvasReady({ font: "ready", photos: ["ready", "error"] })).toBe(true);
  });
});
