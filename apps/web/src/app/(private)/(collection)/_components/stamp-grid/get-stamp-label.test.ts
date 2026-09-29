import type { StampTextBlock } from "@scend/contracts";
import { describe, expect, it } from "vitest";
import { getStampLabel } from "./get-stamp-label";

function createText(text: StampTextBlock["text"]): StampTextBlock {
  return {
    id: text,
    text,
    x: 0,
    y: 0,
    rotation: 0,
    scaleX: 1,
    scaleY: 1,
    fontSize: 24,
    fill: "#FFFFFF",
  };
}

describe("getStampLabel", () => {
  it("joins the texts with commas and flattens line breaks", () => {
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
