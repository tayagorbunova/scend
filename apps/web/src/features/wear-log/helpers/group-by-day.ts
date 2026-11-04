import type { Wear, WearPage } from "@scend/contracts";

export type WearDay = {
  wornOn: Wear["wornOn"];
  wears: Wear[];
};

export function groupByDay(pages: WearPage[]) {
  const days: WearDay[] = [];

  for (const wear of pages.flatMap((page) => page.items)) {
    const lastDay = days.at(-1);

    if (lastDay?.wornOn === wear.wornOn) {
      lastDay.wears.push(wear);
    } else {
      days.push({ wornOn: wear.wornOn, wears: [wear] });
    }
  }

  return days;
}
