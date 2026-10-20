import { describe, expect, it } from "vitest";
import { straightenApostrophes } from "./straighten-apostrophes.ts";

describe("straightenApostrophes", () => {
  it("turns typographic apostrophes into straight ones", () => {
    expect(straightenApostrophes("J’Adore")).toBe("J'Adore");
    expect(straightenApostrophes("‘Replica’ Jazz Club")).toBe("'Replica' Jazz Club");
    expect(straightenApostrophes("Angelsʼ Share")).toBe("Angels' Share");
  });

  it("leaves other text unchanged", () => {
    expect(straightenApostrophes("Terre d'Hermès")).toBe("Terre d'Hermès");
  });
});
