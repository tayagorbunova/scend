import type { StampDesign } from "@scend/contracts";
import { describe, expect, it } from "vitest";
import { getStampLabel } from "./get-stamp-label";

type StampText = StampDesign["texts"][number];

function createText(text: StampText["text"]): StampText {
  return {
    id: text,
    text,
    x: 0,
    y: 0,
    rotation: 0,
    scaleX: 1,
    scaleY: 1,
    fontSize: 24,
    fill: "#ffffff",
    zIndex: 0,
  };
}

describe("getStampLabel", () => {
  it("joins the texts with commas, because screen readers may read a middle dot aloud", () => {
    const texts = [
      createText("Jo Malone"),
      createText("Lime Basil\n& Mandarin"),
      createText("Sep 16 2026"),
    ];

    expect(getStampLabel({ texts })).toBe("Jo Malone, Lime Basil & Mandarin, Sep 16 2026");
  });

  it("skips empty texts", () => {
    const texts = [createText("Jo Malone"), createText(""), createText("  \n ")];

    expect(getStampLabel({ texts })).toBe("Jo Malone");
  });

  it("names a stamp without text", () => {
    expect(getStampLabel({ texts: [] })).toBe("Untitled stamp");
  });
});
