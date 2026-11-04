import type { Wear } from "@scend/contracts";
import { parseWornOn } from "./parse-worn-on";

const WEEKDAY = new Intl.DateTimeFormat("en-GB", { weekday: "long" });

const DAY_AND_MONTH = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long" });

const DAY_MONTH_AND_YEAR = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function formatDay(wornOn: Wear["wornOn"], now = new Date()) {
  const date = parseWornOn(wornOn);
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);

  if (isSameDay(date, now)) {
    return "Today";
  }

  if (isSameDay(date, yesterday)) {
    return "Yesterday";
  }

  const format = date.getFullYear() === now.getFullYear() ? DAY_AND_MONTH : DAY_MONTH_AND_YEAR;

  return `${WEEKDAY.format(date)} ${format.format(date)}`;
}
