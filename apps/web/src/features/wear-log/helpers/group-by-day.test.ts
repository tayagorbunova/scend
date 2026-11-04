import type { Wear, WearPage } from "@scend/contracts";
import { describe, expect, it } from "vitest";
import { groupByDay } from "./group-by-day";

function wear(id: string, wornOn: string): Wear {
  return {
    id,
    wornOn,
    stampIds: ["stamp"],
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

function summarise(pages: WearPage[]) {
  return groupByDay(pages).map((day) => [day.wornOn, day.wears.map((item) => item.id)]);
}

describe("groupByDay", () => {
  it("groups wears by day in the order the API sends them: newest day first, latest added first", () => {
    const pages = [page(wear("b", "2026-11-03"), wear("a", "2026-11-03"), wear("c", "2026-11-01"))];

    expect(summarise(pages)).toEqual([
      ["2026-11-03", ["b", "a"]],
      ["2026-11-01", ["c"]],
    ]);
  });

  it("joins a day split across two pages into one group", () => {
    const pages = [
      page(wear("d", "2026-11-03"), wear("c", "2026-11-02")),
      page(wear("b", "2026-11-02"), wear("a", "2026-10-30")),
    ];

    expect(summarise(pages)).toEqual([
      ["2026-11-03", ["d"]],
      ["2026-11-02", ["c", "b"]],
      ["2026-10-30", ["a"]],
    ]);
  });
});
