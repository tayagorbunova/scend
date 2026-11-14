import { describe, expect, it } from "vitest";
import { createStoryStamp } from "@/lib/story-stamps";
import { getCloseHref } from "./edited-stamp";

const DRAFT = {
  ...createStoryStamp(0, "Santal 33", "Le Labo", "#3a2422"),
  status: "draft" as const,
};

describe("getCloseHref", () => {
  it("closes a draft's editor to the drafts folder, not its fragrance card", () => {
    expect(getCloseHref({ kind: "existing", stamp: DRAFT }, "/collection")).toBe(
      "/collection/drafts",
    );
  });
});
