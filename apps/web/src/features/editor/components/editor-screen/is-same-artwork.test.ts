import { describe, expect, it } from "vitest";
import type { EditorArtwork } from "../../helpers/editor-artwork";
import type { StampText } from "../../types/editor-state";
import { isSameArtwork } from "./is-same-artwork";

const BRAND: StampText = {
  id: "brand",
  text: "Jo Malone",
  x: 32,
  y: 32,
  rotation: 0,
  scaleX: 1,
  scaleY: 1,
  fontSize: 32,
  fill: "#ffffff",
  zIndex: 1,
};

const ARTWORK: EditorArtwork = {
  design: {
    backgroundColor: "#e0458b",
    noise: 0.25,
    edge: { kind: "perforated", size: 10 },
    frame: null,
    photoPlacements: [{ x: 210, y: 300, rotation: 0, scaleX: 1, scaleY: 1, zIndex: 0 }],
    texts: [BRAND],
  },
  photoImageIds: ["9b2f6c1e-4a3d-4e8b-9f1a-2c7d5e8b3a41"],
};

function withTexts(texts: StampText[]): EditorArtwork {
  return { ...ARTWORK, design: { ...ARTWORK.design, texts } };
}

describe("isSameArtwork", () => {
  it("matches an identical copy", () => {
    expect(isSameArtwork(ARTWORK, structuredClone(ARTWORK))).toBe(true);
  });

  it("ignores key order", () => {
    const reordered: EditorArtwork = {
      photoImageIds: ARTWORK.photoImageIds,
      design: {
        texts: ARTWORK.design.texts.map(({ id, fill, ...rest }) => ({ fill, ...rest, id })),
        photoPlacements: ARTWORK.design.photoPlacements,
        noise: ARTWORK.design.noise,
        edge: ARTWORK.design.edge,
        frame: ARTWORK.design.frame,
        backgroundColor: ARTWORK.design.backgroundColor,
      },
    };

    expect(isSameArtwork(ARTWORK, reordered)).toBe(true);
  });

  it("notices a changed or moved text", () => {
    expect(isSameArtwork(ARTWORK, withTexts([{ ...BRAND, text: "Jo Malone London" }]))).toBe(false);
    expect(isSameArtwork(ARTWORK, withTexts([{ ...BRAND, x: 40 }]))).toBe(false);
  });

  it("notices texts that swap places in the stack", () => {
    const date = { ...BRAND, id: "date", text: "Sep 16, 2026", zIndex: 2 };
    const swapped = [
      { ...BRAND, zIndex: 2 },
      { ...date, zIndex: 1 },
    ];

    expect(isSameArtwork(withTexts([BRAND, date]), withTexts(swapped))).toBe(false);
  });

  it("notices an added text", () => {
    expect(isSameArtwork(ARTWORK, withTexts([BRAND, { ...BRAND, id: "date" }]))).toBe(false);
  });

  it("notices a replaced or removed photo", () => {
    const replaced = { ...ARTWORK, photoImageIds: ["0c3a7d2f-5b4e-4f9c-8a2b-3d8e6f9c4b52"] };
    const removed = { design: { ...ARTWORK.design, photoPlacements: [] }, photoImageIds: [] };

    expect(isSameArtwork(ARTWORK, replaced)).toBe(false);
    expect(isSameArtwork(ARTWORK, removed)).toBe(false);
  });
});
