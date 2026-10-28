import { describe, expect, it } from "vitest";
import { getInitials } from "./get-initials";

describe("getInitials", () => {
  it("takes the first letters of the first and last words", () => {
    expect(getInitials("Taya G.")).toBe("TG");
    expect(getInitials("mary jane watson")).toBe("MW");
  });

  it("takes one letter from a single word", () => {
    expect(getInitials("Taya")).toBe("T");
  });

  it("skips punctuation and words without letters", () => {
    expect(getInitials("  (Taya)  ✨ ")).toBe("T");
    expect(getInitials("Élise Øyen")).toBe("ÉØ");
  });

  it("keeps a letter's accents and vowel signs, even when they're stored as separate marks", () => {
    expect(getInitials("Élise Martin")).toBe("ÉM");
    expect(getInitials("निखिल कुमार")).toBe("निकु");
  });

  it("returns an empty string when there are no letters", () => {
    expect(getInitials("")).toBe("");
    expect(getInitials(" ✨ ")).toBe("");
  });
});
