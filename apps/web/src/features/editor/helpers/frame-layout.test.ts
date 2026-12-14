import { STAMP_HEIGHT } from "@scend/contracts";
import { describe, expect, it } from "vitest";
import { getFrameWindow, getPictureCentre, getWindowCorner } from "./frame-layout";

const EVEN_FRAME = {
  kind: "even",
  thickness: 20,
  captionRatio: 7.5,
  color: "#ffffff",
  zIndex: 0,
} as const;

describe("getFrameWindow", () => {
  it("keeps the picture window at least half the stamp's height", () => {
    const tallestCaption = {
      ...EVEN_FRAME,
      kind: "caption",
      thickness: 48,
      captionRatio: 100,
    } as const;

    expect(getFrameWindow(tallestCaption, { kind: "perforated", size: 10 }).height).toBe(
      STAMP_HEIGHT / 2,
    );
  });

  it("a frame on a perforated edge starts inside the notches", () => {
    expect(getFrameWindow(EVEN_FRAME, { kind: "perforated", size: 16 })).toMatchObject({
      x: 36,
      y: 36,
    });
  });

  it("a frame on a plain edge starts at the stamp's edge", () => {
    expect(getFrameWindow(EVEN_FRAME, { kind: "plain", size: 12 })).toMatchObject({ x: 20, y: 20 });
  });
});

describe("getWindowCorner", () => {
  it("a frame's window corners follow a rounded plain edge", () => {
    expect(getWindowCorner(EVEN_FRAME, { kind: "plain", size: 60 })).toBe(40);
  });
});

describe("getPictureCentre", () => {
  it("the centre of a caption-framed stamp is the middle of its picture window", () => {
    const captionFrame = { ...EVEN_FRAME, kind: "caption" } as const;

    expect(getPictureCentre(captionFrame, { kind: "plain", size: 0 })).toEqual({ x: 210, y: 235 });
  });
});
