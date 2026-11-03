import { describe, expect, it } from "vitest";
import { formatEntryDate } from "./format-entry-date";

describe("formatEntryDate", () => {
  const now = new Date(2026, 10, 3, 12);

  it("shows the year only for entries from another year", () => {
    expect(formatEntryDate(new Date(2026, 9, 24, 12).toISOString(), now)).toBe("24 October");
    expect(formatEntryDate(new Date(2025, 11, 31, 12).toISOString(), now)).toBe("31 December 2025");
  });
});
