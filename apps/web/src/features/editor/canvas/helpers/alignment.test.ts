import { describe, expect, it } from "vitest";
import { findAlignment, getSnapShift } from "./alignment";

const CENTRE = { x: 210, y: 300 };

function box(left: number, top: number, width: number, height: number) {
  return { left, top, right: left + width, bottom: top + height };
}

describe("getSnapShift", () => {
  it("snaps to a line within 4 screen pixels and not beyond", () => {
    const canvasScale = 0.5;

    expect(getSnapShift(box(172, 100, 60, 20), [], CENTRE, canvasScale)).toEqual({ x: 8, y: 0 });
    expect(getSnapShift(box(171, 100, 60, 20), [], CENTRE, canvasScale)).toEqual({ x: 0, y: 0 });
  });
});

describe("findAlignment", () => {
  it("lines up like with like, so a left edge never matches a middle", () => {
    const brand = { nodeId: "text-brand", box: box(36, 30, 100, 30) };

    expect(findAlignment(box(86, 200, 40, 20), [brand], CENTRE, 0.5).matches).toEqual([]);
    expect(findAlignment(box(36, 200, 40, 20), [brand], CENTRE, 0.5).matches).toEqual([
      { axis: "x", at: 36, from: 30, to: 220, nodeId: "text-brand" },
    ]);
  });
});
