import { describe, expect, it } from "vitest";
import { isCanvasReady } from "./is-canvas-ready";

describe("isCanvasReady", () => {
  it("waits for the font", () => {
    expect(isCanvasReady({ fontStatus: "loading", photoStatus: "ready" })).toBe(false);
  });

  it("waits for the photo", () => {
    expect(isCanvasReady({ fontStatus: "ready", photoStatus: "loading" })).toBe(false);
  });

  it("is ready without a photo once the font is ready", () => {
    expect(isCanvasReady({ fontStatus: "ready", photoStatus: null })).toBe(true);
  });

  it("is ready once the font and the photo are ready", () => {
    expect(isCanvasReady({ fontStatus: "ready", photoStatus: "ready" })).toBe(true);
  });

  it("is ready after errors, because the canvas shows its own errors", () => {
    expect(isCanvasReady({ fontStatus: "error", photoStatus: "error" })).toBe(true);
  });
});
