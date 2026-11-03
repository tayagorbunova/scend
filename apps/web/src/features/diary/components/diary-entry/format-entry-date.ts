import type { DiaryEntry } from "@scend/contracts";

const DAY_AND_MONTH = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long" });

const DAY_MONTH_AND_YEAR = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function formatEntryDate(createdAt: DiaryEntry["createdAt"], now = new Date()) {
  const date = new Date(createdAt);
  const format = date.getFullYear() === now.getFullYear() ? DAY_AND_MONTH : DAY_MONTH_AND_YEAR;

  return format.format(date);
}
