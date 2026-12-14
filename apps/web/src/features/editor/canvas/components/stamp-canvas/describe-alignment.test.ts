import { describe, expect, it } from "vitest";
import { NEW_TEXT } from "../../../constants/editor-defaults";
import { describeAlignment } from "./describe-alignment";
import { getTextNodeId } from "./get-selection-box";

const NOT_CENTRED = { isCentredX: false, isCentredY: false };

function makeText(id: string, text: string) {
  return { ...NEW_TEXT, id, text, zIndex: 1 };
}

function linedUpWith(textId: string) {
  return { axis: "x", at: 36, from: 30, to: 220, nodeId: getTextNodeId(textId) } as const;
}

describe("describeAlignment", () => {
  it("names up to three lined-up items, and two plus a count beyond that", () => {
    const texts = [
      makeText("brand", "Chanel"),
      makeText("name", "Bleu de Chanel"),
      makeText("date", "Nov 12, 2026"),
      makeText("place", "Paris"),
    ];
    const threeMatches = [linedUpWith("brand"), linedUpWith("name"), linedUpWith("date")];

    expect(
      describeAlignment({ ...NOT_CENTRED, matches: threeMatches }, { photos: [], texts }),
    ).toBe("Lined up with Chanel, Bleu de Chanel, and Nov 12, 2026");
    expect(
      describeAlignment(
        { isCentredX: true, isCentredY: false, matches: [...threeMatches, linedUpWith("place")] },
        { photos: [], texts },
      ),
    ).toBe("Centred horizontally, lined up with Chanel, Bleu de Chanel, and 2 more items");
  });

  it("names a text by its first line that isn't empty", () => {
    const texts = [makeText("brand", "\n   \n  Chanel  \nNo 5")];

    expect(
      describeAlignment({ ...NOT_CENTRED, matches: [linedUpWith("brand")] }, { photos: [], texts }),
    ).toBe("Lined up with Chanel");
  });
});
