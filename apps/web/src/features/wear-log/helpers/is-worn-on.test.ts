import { describe, expect, it } from "vitest";
import { createStoryWear } from "./story-wears";
import { isWornOn } from "./is-worn-on";

describe("isWornOn", () => {
  it("hides today's blank ticket once today has a wear for this fragrance", () => {
    const wears = [createStoryWear(0, "2026-11-15", []), createStoryWear(1, "2026-11-12", [])];

    expect(isWornOn(wears, "2026-11-15")).toBe(true);
  });

  it("keeps today's blank ticket when the latest wear is from another day", () => {
    const wears = [createStoryWear(0, "2026-11-14", []), createStoryWear(1, "2026-11-12", [])];

    expect(isWornOn(wears, "2026-11-15")).toBe(false);
  });
});
