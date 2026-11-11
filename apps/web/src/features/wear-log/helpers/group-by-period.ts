import type { Wear, WearPage } from "@scend/contracts";
import { isUpcoming } from "./is-upcoming";
import { parseWornOn } from "./parse-worn-on";

export type WearPeriod = {
  key: string;
  title: string;
  wears: Wear[];
};

const MONTH = new Intl.DateTimeFormat("en-GB", { month: "long" });

function startOfWeek(now: Date) {
  const daysSinceMonday = (now.getDay() + 6) % 7;

  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysSinceMonday);
}

// Calendar periods never overlap, unlike rolling ones such as "Last 30 days".
// Keys become view transition names, which can't contain spaces.
function findPeriod(wornOn: Wear["wornOn"], now: Date): Omit<WearPeriod, "wears"> {
  const date = parseWornOn(wornOn);

  if (isUpcoming(wornOn, now)) {
    return { key: "upcoming", title: "Upcoming" };
  }

  if (date >= startOfWeek(now)) {
    return { key: "this-week", title: "This week" };
  }

  if (date >= new Date(now.getFullYear(), now.getMonth(), 1)) {
    return { key: "this-month", title: "Earlier this month" };
  }

  if (date.getFullYear() !== now.getFullYear()) {
    const year = String(date.getFullYear());

    return { key: year, title: year };
  }

  return { key: wornOn.slice(0, 7), title: MONTH.format(date) };
}

export function groupByPeriod(pages: WearPage[], now = new Date()) {
  const periods: WearPeriod[] = [];

  for (const wear of pages.flatMap((page) => page.items)) {
    const period = findPeriod(wear.wornOn, now);
    const lastPeriod = periods.at(-1);

    if (lastPeriod?.key === period.key) {
      lastPeriod.wears.push(wear);
    } else {
      periods.push({ ...period, wears: [wear] });
    }
  }

  return periods;
}
