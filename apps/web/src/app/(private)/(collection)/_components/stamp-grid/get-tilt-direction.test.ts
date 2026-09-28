import { describe, expect, it } from "vitest";
import { getTiltDirection } from "./get-tilt-direction";

describe("getTiltDirection", () => {
  it("gives the same stamp the same direction every time", () => {
    const stampId = "0f3c9a52-7d41-4e6b-9c1a-2b8e5d7f4a10";

    expect(getTiltDirection(stampId)).toBe(getTiltDirection(stampId));
  });

  it("tilts some stamps left and some right", () => {
    expect(getTiltDirection("a")).toBe("left");
    expect(getTiltDirection("b")).toBe("right");
  });
});
