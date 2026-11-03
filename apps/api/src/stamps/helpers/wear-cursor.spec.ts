import { describe, expect, it } from "vitest";
import { decodeWearCursor, encodeWearCursor } from "./wear-cursor.ts";

describe("wear cursor", () => {
  it("gives back the same position, microseconds included", () => {
    const cursor = {
      wornOn: "2026-11-03",
      createdAt: "2026-11-03 09:15:42.123456+00",
      id: "0b7e9a52-55e7-4a8e-b6a7-2f5d5d6c9f11",
    };

    expect(decodeWearCursor(encodeWearCursor(cursor))).toEqual(cursor);
  });

  it.each(["not-a-cursor", encodeWearCursor({ wornOn: "yesterday", createdAt: "x", id: "1" })])(
    "refuses a cursor it didn't give out: %s",
    (value) => {
      expect(decodeWearCursor(value)).toBeNull();
    },
  );
});
