import type { Wear, WearPage } from "@scend/contracts";
import { describe, expect, it } from "vitest";
import { getRecentStampIds } from "./get-recent-stamp-ids";

function wear(wornOn: string, stampIds: string[]): Wear {
  return {
    id: `${wornOn}-${stampIds.join("-")}`,
    wornOn,
    stampIds,
    occasions: [],
    moods: [],
    weather: [],
    temperatures: [],
    timesOfDay: [],
    note: "",
    createdAt: "2026-11-03T12:00:00.000Z",
    updatedAt: "2026-11-03T12:00:00.000Z",
  };
}

function page(...items: Wear[]): WearPage {
  return { items, nextCursor: null };
}

describe("getRecentStampIds", () => {
  it("lists worn fragrances newest first, once each, leaving out upcoming wears", () => {
    const friday = new Date(2026, 10, 13, 12);
    const pages = [
      page(wear("2026-11-20", ["planned"]), wear("2026-11-13", ["oud", "rose"])),
      page(wear("2026-11-10", ["rose", "vetiver"]), wear("2026-11-02", ["oud"])),
    ];

    expect(getRecentStampIds(pages, friday)).toEqual(["oud", "rose", "vetiver"]);
  });

  it("stops at 12 fragrances", () => {
    const friday = new Date(2026, 10, 13, 12);
    const ids = Array.from({ length: 14 }, (_, index) => `stamp-${index + 1}`);

    expect(getRecentStampIds([page(wear("2026-11-12", ids))], friday)).toHaveLength(12);
  });
});
