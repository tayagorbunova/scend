import type { Stamp } from "@scend/contracts";
import { describe, expect, it } from "vitest";
import { NEW_TEXT } from "../constants/editor-defaults";
import { createEditorState, getArtworkFields } from "./editor-artwork";

const PHOTO_ID = "11111111-1111-4111-8111-111111111111";
const PLACEMENT = { x: 100, y: 200, rotation: 10, scaleX: 1.5, scaleY: 1.5 };
const TEXT = { ...NEW_TEXT, id: "brand", text: "Le Labo", fontSize: 40 };

function createStamp(photo: boolean): Pick<Stamp, "design" | "photo"> {
  return {
    design: {
      backgroundColor: "#e0458b",
      noise: 0.25,
      photoPlacement: photo ? PLACEMENT : null,
      texts: [TEXT],
    },
    photo: photo ? { id: PHOTO_ID, url: "https://storage.test/photo.webp" } : null,
  };
}

describe("createEditorState", () => {
  it("selects the photo of an existing stamp that has one", () => {
    expect(createEditorState(createStamp(true)).interaction).toEqual({ kind: "photo" });
    expect(createEditorState(createStamp(false)).interaction).toEqual({ kind: "none" });
  });

  it("gives back the same design and photo id it was opened with", () => {
    const stamp = createStamp(true);

    expect(getArtworkFields(createEditorState(stamp))).toEqual({
      design: stamp.design,
      photoImageId: PHOTO_ID,
    });
  });
});
