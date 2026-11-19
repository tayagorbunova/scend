import { describe, expect, it } from "vitest";
import { createStoryStamp } from "@/lib/story-stamps";
import { getClosePanel } from "./edited-stamp";

const SAVED = createStoryStamp(0, "Santal 33", "Le Labo", "#3a2422");

const DRAFT = { ...SAVED, status: "draft" as const };

describe("getClosePanel", () => {
  it("closes a draft's editor without opening a fragrance card, since drafts have none", () => {
    expect(getClosePanel({ kind: "existing", stamp: DRAFT })).toBeNull();
  });

  it("closes a saved stamp's editor to its fragrance card", () => {
    expect(getClosePanel({ kind: "existing", stamp: SAVED })).toEqual({
      kind: "fragrance",
      id: SAVED.id,
      view: "diary",
    });
  });
});
