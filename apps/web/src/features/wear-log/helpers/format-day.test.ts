import { describe, expect, it } from "vitest";
import { formatDay } from "./format-day";

describe("formatDay", () => {
  it("says Today and Yesterday by the reader's own date, even just after midnight", () => {
    const justAfterMidnight = new Date(2026, 10, 3, 0, 30);

    expect(formatDay("2026-11-03", justAfterMidnight)).toBe("Today");
    expect(formatDay("2026-11-02", justAfterMidnight)).toBe("Yesterday");
    expect(formatDay("2026-11-01", justAfterMidnight)).toBe("Sunday 1 November");
  });

  it("says Yesterday across the turn of a month and a year", () => {
    expect(formatDay("2026-10-31", new Date(2026, 10, 1, 12))).toBe("Yesterday");
    expect(formatDay("2025-12-31", new Date(2026, 0, 1, 12))).toBe("Yesterday");
  });

  it("shows the year only for days in another year", () => {
    const today = new Date(2026, 10, 3, 12);

    expect(formatDay("2026-01-04", today)).toBe("Sunday 4 January");
    expect(formatDay("2025-11-01", today)).toBe("Saturday 1 November 2025");
  });
});
