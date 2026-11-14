import { describe, expect, it } from "vitest";
import { toPastel } from "./to-pastel";

describe("toPastel", () => {
  it("turns any picked colour into a pastel of the same hue, and keeps white white", () => {
    expect(toPastel("#ff0000")).toBe("#ffc4b9");
    expect(toPastel("#1e3a8a")).toBe("#bed7ff");
    expect(toPastel("#808080")).toBe("#d7d7d7");
    expect(toPastel("#ffffff")).toBe("#ffffff");
  });

  it("keeps a colour that is already pale and soft as picked", () => {
    expect(toPastel("#f5efe0")).toBe("#f5efe0");
  });
});
