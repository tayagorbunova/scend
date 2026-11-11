import type { Wear, WearPage } from "@scend/contracts";
import { describe, expect, it } from "vitest";
import { groupByPeriod } from "./group-by-period";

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

function summarise(pages: WearPage[], now: Date) {
  return groupByPeriod(pages, now).map((period) => [
    period.title,
    period.wears.map((item) => item.id),
  ]);
}

describe("groupByPeriod", () => {
  it("puts tomorrow's wear under Upcoming, above This week", () => {
    const friday = new Date(2026, 10, 13, 12);
    const pages = [
      page(
        wear("next-year", "2027-03-01"),
        wear("tomorrow", "2026-11-14"),
        wear("today", "2026-11-13"),
      ),
    ];

    expect(summarise(pages, friday)).toEqual([
      ["Upcoming", ["next-year", "tomorrow"]],
      ["This week", ["today"]],
    ]);
  });

  it("puts Monday's wears under This week on a Sunday", () => {
    const sunday = new Date(2026, 10, 15, 12);
    const pages = [
      page(wear("sun", "2026-11-15"), wear("mon", "2026-11-09"), wear("sat", "2026-11-08")),
    ];

    expect(summarise(pages, sunday)).toEqual([
      ["This week", ["sun", "mon"]],
      ["Earlier this month", ["sat"]],
    ]);
  });

  it("puts earlier days of this week under This week when the week began last month", () => {
    const wednesday = new Date(2026, 11, 2, 12);
    const pages = [page(wear("mon", "2026-11-30"), wear("sun", "2026-11-29"))];

    expect(summarise(pages, wednesday)).toEqual([
      ["This week", ["mon"]],
      ["November", ["sun"]],
    ]);
  });

  it("starts Earlier this month on the 1st", () => {
    const friday = new Date(2026, 10, 13, 12);
    const pages = [page(wear("first", "2026-11-01"), wear("last", "2026-10-31"))];

    expect(summarise(pages, friday)).toEqual([
      ["Earlier this month", ["first"]],
      ["October", ["last"]],
    ]);
  });

  it("groups last year's wears under the year in January", () => {
    const january = new Date(2027, 0, 20, 12);
    const pages = [
      page(wear("jan", "2027-01-04"), wear("dec", "2026-12-31"), wear("sep", "2026-09-28")),
    ];

    expect(summarise(pages, january)).toEqual([
      ["Earlier this month", ["jan"]],
      ["2026", ["dec", "sep"]],
    ]);
  });

  it("joins a period split across two pages into one group", () => {
    const friday = new Date(2026, 10, 13, 12);
    const pages = [
      page(wear("d", "2026-11-12"), wear("c", "2026-10-20")),
      page(wear("b", "2026-10-02"), wear("a", "2026-09-30")),
    ];

    expect(summarise(pages, friday)).toEqual([
      ["This week", ["d"]],
      ["October", ["c", "b"]],
      ["September", ["a"]],
    ]);
  });
});
