import type { Stamp } from "@scend/contracts";
import { describe, expect, it } from "vitest";
import { NEW_TEXT } from "../constants/editor-defaults";
import { createEditorState, getArtworkFields } from "./editor-artwork";

const PHOTO_ID = "11111111-1111-4111-8111-111111111111";
const PLACEMENT = { x: 100, y: 200, rotation: 10, scaleX: 1.5, scaleY: 1.5 };
const TEXT = { ...NEW_TEXT, id: "brand", text: "Le Labo", fontSize: 40 };

type StampPhoto = "with photo" | "without photo";

function createStamp(photo: StampPhoto): Pick<Stamp, "design" | "photos"> {
  const hasPhoto = photo === "with photo";

  return {
    design: {
      backgroundColor: "#e0458b",
      noise: 0.25,
      border: null,
      photoPlacements: hasPhoto ? [PLACEMENT] : [],
      texts: [TEXT],
    },
    photos: hasPhoto ? [{ id: PHOTO_ID, url: "https://storage.test/photo.webp" }] : [],
  };
}

describe("createEditorState", () => {
  it("selects the photo of an existing stamp that has one", () => {
    expect(createEditorState(createStamp("with photo")).interaction).toEqual({ kind: "photo" });
    expect(createEditorState(createStamp("without photo")).interaction).toEqual({ kind: "none" });
  });

  it("gives back the same design and photo id it was opened with", () => {
    const stamp = createStamp("with photo");

    expect(getArtworkFields(createEditorState(stamp))).toEqual({
      design: stamp.design,
      photoImageIds: [PHOTO_ID],
    });
  });
});
