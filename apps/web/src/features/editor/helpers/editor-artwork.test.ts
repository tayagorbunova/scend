import type { Stamp } from "@scend/contracts";
import { describe, expect, it } from "vitest";
import { NEW_TEXT } from "../constants/editor-defaults";
import { createEditorState, getArtworkFields } from "./editor-artwork";

const PHOTO_ID = "11111111-1111-4111-8111-111111111111";
const OTHER_PHOTO_ID = "22222222-2222-4222-8222-222222222222";
const PLACEMENT = { x: 100, y: 200, rotation: 10, scaleX: 1.5, scaleY: 1.5, zIndex: 0 };
const TEXT = { ...NEW_TEXT, id: "brand", text: "Le Labo", fontSize: 40, zIndex: 1 };

type StampPhoto = "with photo" | "without photo";

function createStamp(photo: StampPhoto): Pick<Stamp, "design" | "photos"> {
  const hasPhoto = photo === "with photo";

  return {
    design: {
      backgroundColor: "#e0458b",
      noise: 0.25,
      edge: { kind: "perforated", size: 10 },
      frame: null,
      photoPlacements: hasPhoto ? [PLACEMENT] : [],
      texts: [TEXT],
    },
    photos: hasPhoto ? [{ id: PHOTO_ID, url: "https://storage.test/photo.webp" }] : [],
  };
}

describe("createEditorState", () => {
  it("selects the first photo of an existing stamp that has any", () => {
    expect(createEditorState(createStamp("with photo")).interaction).toEqual({
      kind: "photo",
      id: PHOTO_ID,
    });
    expect(createEditorState(createStamp("without photo")).interaction).toEqual({ kind: "none" });
  });

  it("gives back the same design and photo id it was opened with", () => {
    const stamp = createStamp("with photo");

    expect(getArtworkFields(createEditorState(stamp))).toEqual({
      design: stamp.design,
      photoImageIds: [PHOTO_ID],
    });
  });

  it("saves every image with its place, in the order the images were added", () => {
    const stamp: Pick<Stamp, "design" | "photos"> = {
      design: {
        ...createStamp("without photo").design,
        photoPlacements: [
          PLACEMENT,
          { x: 300, y: 400, rotation: 0, scaleX: 0.6, scaleY: 0.6, zIndex: 2 },
        ],
      },
      photos: [
        { id: OTHER_PHOTO_ID, url: "https://storage.test/other.webp" },
        { id: PHOTO_ID, url: "https://storage.test/photo.webp" },
      ],
    };

    expect(getArtworkFields(createEditorState(stamp))).toEqual({
      design: stamp.design,
      photoImageIds: [OTHER_PHOTO_ID, PHOTO_ID],
    });
  });

  it("saves the stamp's edge", () => {
    const stamp = createStamp("without photo");
    const wavy: Pick<Stamp, "design" | "photos"> = {
      ...stamp,
      design: { ...stamp.design, edge: { kind: "wavy", size: 9 } },
    };

    expect(getArtworkFields(createEditorState(wavy)).design.edge).toEqual({
      kind: "wavy",
      size: 9,
    });
  });

  it("reopens a stamp with its layers in the saved order", () => {
    const stamp: Pick<Stamp, "design" | "photos"> = {
      design: {
        ...createStamp("with photo").design,
        frame: { kind: "even", thickness: 20, captionRatio: 7.5, color: "#ffffff", zIndex: 0 },
        photoPlacements: [{ ...PLACEMENT, zIndex: 2 }],
        texts: [{ ...TEXT, zIndex: 1 }],
      },
      photos: [{ id: PHOTO_ID, url: "https://storage.test/photo.webp" }],
    };

    expect(getArtworkFields(createEditorState(stamp)).design).toEqual(stamp.design);
  });
});
