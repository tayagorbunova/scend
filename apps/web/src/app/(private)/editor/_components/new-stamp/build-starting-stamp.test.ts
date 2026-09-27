import type { Fragrance } from "@scend/contracts";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { STAMP_TEMPLATE, TEXT_LINE_HEIGHT } from "../stamp-editor/constants";
import { buildStartingStamp } from "./build-starting-stamp";

const { countTextLines } = vi.hoisted(() => ({ countTextLines: vi.fn() }));

vi.mock("../stamp-editor/text-measurement", () => ({ countTextLines }));

const OUD_WOOD: Fragrance = {
  id: "0b0f7d9e-5d8c-4b43-9d7c-2f1d8f4c2a10",
  name: "Oud Wood",
  concentration: "eau_de_parfum",
  brand: { id: "5b1e0f3a-7c2d-4e6f-8a9b-0c1d2e3f4a5b", name: "Tom Ford" },
  isPrivate: false,
};

const BACCARAT_ROUGE: Fragrance = {
  id: "3e4f5a6b-7c8d-4e9f-8a0b-1c2d3e4f5a6b",
  name: "Baccarat Rouge 540",
  concentration: "eau_de_parfum",
  brand: { id: "6f5e4d3c-2b1a-4f0e-9d8c-7b6a5f4e3d2c", name: "Maison Francis Kurkdjian" },
  isPrivate: false,
};

async function getDateText(date: Date) {
  const stamp = await buildStartingStamp(OUD_WOOD, date);

  return stamp.texts.find((text) => text.id === "date")?.text;
}

describe("buildStartingStamp", () => {
  beforeEach(() => {
    countTextLines.mockResolvedValue(1);
  });

  it("puts the brand, the name and the date in the template's places, with no image", async () => {
    const stamp = await buildStartingStamp(OUD_WOOD, new Date(2026, 8, 27));

    expect(stamp).toEqual({
      backgroundColor: STAMP_TEMPLATE.backgroundColor,
      noise: STAMP_TEMPLATE.noise,
      image: null,
      texts: [
        { ...STAMP_TEMPLATE.texts.brand, id: "brand", text: "Tom Ford" },
        { ...STAMP_TEMPLATE.texts.perfume, id: "perfume", text: "Oud Wood" },
        { ...STAMP_TEMPLATE.texts.date, id: "date", text: "Sep 27, 2026" },
      ],
    });
    expect(countTextLines).toHaveBeenCalledWith("Tom Ford", STAMP_TEMPLATE.texts.brand.fontSize);
  });

  it("moves the name below a brand that wraps", async () => {
    countTextLines.mockResolvedValue(2);

    const stamp = await buildStartingStamp(BACCARAT_ROUGE, new Date(2026, 8, 27));
    const lineHeight = STAMP_TEMPLATE.texts.brand.fontSize * TEXT_LINE_HEIGHT;

    expect(stamp.texts).toEqual([
      { ...STAMP_TEMPLATE.texts.brand, id: "brand", text: "Maison Francis Kurkdjian" },
      {
        ...STAMP_TEMPLATE.texts.perfume,
        id: "perfume",
        text: "Baccarat Rouge 540",
        y: STAMP_TEMPLATE.texts.perfume.y + lineHeight,
      },
      { ...STAMP_TEMPLATE.texts.date, id: "date", text: "Sep 27, 2026" },
    ]);
  });

  it("writes the date with English month names and no leading zeros", async () => {
    expect(await getDateText(new Date(2026, 0, 5))).toBe("Jan 5, 2026");
    expect(await getDateText(new Date(2026, 11, 31))).toBe("Dec 31, 2026");
  });

  it("uses the local date, even late in the evening", async () => {
    expect(await getDateText(new Date(2026, 8, 27, 23, 59))).toBe("Sep 27, 2026");
  });
});
