import { STAMP_HEIGHT } from "@scend/contracts";
import { describe, expect, it } from "vitest";
import { getBorderWindow } from "./border-layout";

describe("getBorderWindow", () => {
  it("keeps the picture window at least half the stamp's height", () => {
    const tallestCaption = {
      kind: "caption",
      thickness: 48,
      captionRatio: 100,
      color: "#ffffff",
      zIndex: 0,
    } as const;

    expect(getBorderWindow(tallestCaption).height).toBe(STAMP_HEIGHT / 2);
  });
});
