import { describe, expect, it } from "vitest";
import { leavesArea } from "./leaves-area";

const CARD = "/collection/folders/f1?panel=fragrance/3f2a1c9e-8b7d-4e6f-9a1b-2c3d4e5f6a7b";

describe("leavesArea", () => {
  it("asks the panel's guard when a link changes the panel", () => {
    expect(leavesArea("/collection/folders/f1", "panel", CARD)).toBe(true);
  });

  it("doesn't ask the panel's guard when a folder link keeps the panel open", () => {
    expect(
      leavesArea(
        "/collection/folders/f2?panel=fragrance/3f2a1c9e-8b7d-4e6f-9a1b-2c3d4e5f6a7b",
        "panel",
        CARD,
      ),
    ).toBe(false);
  });

  it("asks the page's guard when a link changes the page", () => {
    expect(leavesArea("/history", "page", "/collection/folders/new")).toBe(true);
  });

  it("doesn't ask the page's guard when a link only opens a panel on the same page", () => {
    expect(
      leavesArea(
        "/collection/folders/new?panel=fragrance/3f2a1c9e-8b7d-4e6f-9a1b-2c3d4e5f6a7b",
        "page",
        "/collection/folders/new",
      ),
    ).toBe(false);
  });
});
