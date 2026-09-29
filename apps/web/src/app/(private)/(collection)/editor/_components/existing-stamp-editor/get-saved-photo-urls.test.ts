import { describe, expect, it } from "vitest";
import type { Stamp } from "@scend/contracts";
import { getSavedPhotoUrls } from "./get-saved-photo-urls";

const DESIGN_WITH_PHOTO = { image: { imageId: "photo-1" } } as Stamp["design"];
const DESIGN_WITHOUT_PHOTO = { image: null } as Stamp["design"];

describe("getSavedPhotoUrls", () => {
  it("maps the stamp's photo id to its url", () => {
    expect(
      getSavedPhotoUrls({ design: DESIGN_WITH_PHOTO, photoUrl: "https://r2/photo-1.webp" }),
    ).toEqual({ "photo-1": "https://r2/photo-1.webp" });
  });

  it("is empty without a photo in the design", () => {
    expect(getSavedPhotoUrls({ design: DESIGN_WITHOUT_PHOTO, photoUrl: null })).toEqual({});
  });

  it("is empty when the photo has no url", () => {
    expect(getSavedPhotoUrls({ design: DESIGN_WITH_PHOTO, photoUrl: null })).toEqual({});
  });
});
