import type { UploadedPhoto } from "@scend/contracts";
import { describe, expect, it } from "vitest";
import { DEFAULT_PHOTO_PLACEMENT } from "../../../constants/editor-defaults";
import { TEXT_LINE_HEIGHT } from "../../../constants/text-box";
import { buildStartingState } from "./build-starting-state";
import { STAMP_TEMPLATE } from "./stamp-template";

const OUD_WOOD = { name: "Oud Wood", brand: { id: "b1", name: "Tom Ford" } };
const SEPTEMBER_27 = new Date(2026, 8, 27);

const PHOTO: UploadedPhoto = {
  id: "9a8b7c6d-5e4f-4a3b-9c2d-1e0f9a8b7c6d",
  url: "https://images.example/photo.png",
  width: 400,
  height: 800,
  warning: null,
};

function getDateText(date: Date) {
  const state = buildStartingState({ fragrance: OUD_WOOD, photo: null, date, brandLineCount: 1 });

  return state.texts.find((text) => text.id === "date")?.text;
}

describe("buildStartingState", () => {
  it("puts the brand, the name and the date in the template's places, with nothing selected", () => {
    const state = buildStartingState({
      fragrance: OUD_WOOD,
      photo: null,
      date: SEPTEMBER_27,
      brandLineCount: 1,
    });

    expect(state).toEqual({
      backgroundColor: STAMP_TEMPLATE.backgroundColor,
      noise: STAMP_TEMPLATE.noise,
      edge: { kind: "perforated", sizes: { perforated: 10, plain: 12, wavy: 7 } },
      frame: null,
      texts: [
        { ...STAMP_TEMPLATE.texts.brand, id: "brand", text: "Tom Ford", zIndex: 1 },
        { ...STAMP_TEMPLATE.texts.fragrance, id: "fragrance", text: "Oud Wood", zIndex: 2 },
        { ...STAMP_TEMPLATE.texts.date, id: "date", text: "Sep 27, 2026", zIndex: 3 },
      ],
      photos: [],
      interaction: { kind: "none" },
    });
  });

  it("moves the name below a brand that wraps", () => {
    const state = buildStartingState({
      fragrance: OUD_WOOD,
      photo: null,
      date: SEPTEMBER_27,
      brandLineCount: 2,
    });
    const lineHeight = STAMP_TEMPLATE.texts.brand.fontSize * TEXT_LINE_HEIGHT;

    expect(state.texts[1]?.y).toBe(STAMP_TEMPLATE.texts.fragrance.y + lineHeight);
  });

  it("starts a new stamp with the start screen's photo as its only image, centred and selected", () => {
    const state = buildStartingState({
      fragrance: OUD_WOOD,
      photo: PHOTO,
      date: SEPTEMBER_27,
      brandLineCount: 1,
    });

    expect(state.photos).toEqual([
      {
        id: PHOTO.id,
        url: PHOTO.url,
        warning: null,
        naturalSize: { width: 400, height: 800 },
        placement: { ...DEFAULT_PHOTO_PLACEMENT, zIndex: 0 },
      },
    ]);
    expect(state.interaction).toEqual({ kind: "photo", id: PHOTO.id });
  });

  it("writes the date with English month names and no leading zeros", () => {
    expect(getDateText(new Date(2026, 0, 5))).toBe("Jan 5, 2026");
    expect(getDateText(new Date(2026, 11, 31))).toBe("Dec 31, 2026");
  });

  it("uses the local date, even just after midnight or late in the evening", () => {
    expect(getDateText(new Date(2026, 8, 27, 0, 30))).toBe("Sep 27, 2026");
    expect(getDateText(new Date(2026, 8, 27, 23, 59))).toBe("Sep 27, 2026");
  });
});
