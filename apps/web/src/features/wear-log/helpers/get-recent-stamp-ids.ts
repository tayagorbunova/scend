import type { Stamp, WearPage } from "@scend/contracts";
import { isUpcoming } from "./is-upcoming";

const RECENT_COUNT = 12;

export function getRecentStampIds(pages: WearPage[], now = new Date()) {
  const recent = new Set<Stamp["id"]>();

  for (const wear of pages.flatMap((page) => page.items)) {
    if (isUpcoming(wear.wornOn, now)) {
      continue;
    }

    for (const stampId of wear.stampIds) {
      recent.add(stampId);
    }
  }

  return [...recent].slice(0, RECENT_COUNT);
}
