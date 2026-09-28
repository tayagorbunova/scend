import type { StampDesign } from "@scend/contracts";
import { describe, expect, it } from "vitest";
import { isSameDesign } from "./is-same-design";

const DESIGN: StampDesign = {
  backgroundColor: "#e0458b",
  noise: 0.25,
  image: {
    imageId: "9b2f6c1e-4a3d-4e8b-9f1a-2c7d5e8b3a41",
    x: 210,
    y: 300,
    rotation: 0,
    scaleX: 1,
    scaleY: 1,
  },
  texts: [
    {
      id: "brand",
      text: "Jo Malone",
      x: 32,
      y: 32,
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
      fontSize: 32,
      fill: "#ffffff",
    },
  ],
};

describe("isSameDesign", () => {
  it("matches an identical copy", () => {
    expect(isSameDesign(DESIGN, structuredClone(DESIGN))).toBe(true);
  });

  it("ignores key order", () => {
    const reordered: StampDesign = {
      texts: DESIGN.texts.map(({ id, fill, ...rest }) => ({ fill, ...rest, id })),
      image: DESIGN.image,
      noise: DESIGN.noise,
      backgroundColor: DESIGN.backgroundColor,
    };

    expect(isSameDesign(DESIGN, reordered)).toBe(true);
  });

  it("notices a changed text", () => {
    const changed: StampDesign = {
      ...DESIGN,
      texts: [{ ...DESIGN.texts[0], text: "Jo Malone London" }],
    };

    expect(isSameDesign(DESIGN, changed)).toBe(false);
  });

  it("notices a moved text", () => {
    const moved: StampDesign = { ...DESIGN, texts: [{ ...DESIGN.texts[0], x: 40 }] };

    expect(isSameDesign(DESIGN, moved)).toBe(false);
  });

  it("notices reordered texts", () => {
    const withTwoTexts: StampDesign = {
      ...DESIGN,
      texts: [...DESIGN.texts, { ...DESIGN.texts[0], id: "date", text: "Sep 16 2026" }],
    };
    const reordered: StampDesign = { ...withTwoTexts, texts: [...withTwoTexts.texts].reverse() };

    expect(isSameDesign(withTwoTexts, reordered)).toBe(false);
  });

  it("notices an added text", () => {
    const added: StampDesign = {
      ...DESIGN,
      texts: [...DESIGN.texts, { ...DESIGN.texts[0], id: "date" }],
    };

    expect(isSameDesign(DESIGN, added)).toBe(false);
  });

  it("notices a removed image", () => {
    expect(isSameDesign(DESIGN, { ...DESIGN, image: null })).toBe(false);
  });
});
