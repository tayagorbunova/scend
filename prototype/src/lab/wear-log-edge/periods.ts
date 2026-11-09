import { daysAgo, type Wear } from "@/features/wear-log/mock-wears";
import { parseDate, type Day } from "@/features/wear-log/shared";

export type Group = { key: string; title: string; wears: Wear[] };

// Calendar groups never overlap: this week, the rest of this month, earlier months this year, then whole years.
// Keys go into view transition names, which can't contain spaces.
function period(date: string): Pick<Group, "key" | "title"> {
  const today = new Date();

  if (date >= daysAgo((today.getDay() + 6) % 7)) {
    return { key: "this-week", title: "This week" };
  }

  if (date >= daysAgo(today.getDate() - 1)) {
    return { key: "this-month", title: "Earlier this month" };
  }

  const parsed = parseDate(date);
  const year = String(parsed.getFullYear());

  if (parsed.getFullYear() !== today.getFullYear()) {
    return { key: year, title: year };
  }

  return { key: date.slice(0, 7), title: parsed.toLocaleDateString("en-GB", { month: "long" }) };
}

export function groupByPeriod(days: Day[]): Group[] {
  const groups: Group[] = [];

  for (const day of days) {
    const { key, title } = period(day.date);
    const last = groups.at(-1);

    if (last?.key === key) {
      last.wears.push(...day.wears);
    } else {
      groups.push({ key, title, wears: [...day.wears] });
    }
  }

  return groups;
}
