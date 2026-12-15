import { describe, expect, it } from "vitest";
import { NEW_TEXT } from "../constants/editor-defaults";
import { getTextName } from "./layer-names";

describe("text names", () => {
  it("joins a multi-line text onto one line and names a blank text by its position", () => {
    const texts = [
      { ...NEW_TEXT, id: "name", text: "  Coco\n  Mademoiselle ", zIndex: 0 },
      { ...NEW_TEXT, id: "date", text: " \n ", zIndex: 1 },
    ];

    expect(texts.map((text) => getTextName(texts, text))).toEqual([
      "Coco Mademoiselle",
      "Empty text 2",
    ]);
  });
});
