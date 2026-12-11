import { describe, expect, it } from "vitest";
import { exportStampPicture } from "./export-stamp-picture";

describe("exportStampPicture", () => {
  it("refuses to make the stamp picture without an image that failed to load", () => {
    expect(() => exportStampPicture(null, { font: "ready", photos: ["error", "ready"] })).toThrow(
      "Your photo couldn't be loaded. Remove it or add it again, then save.",
    );
  });
});
