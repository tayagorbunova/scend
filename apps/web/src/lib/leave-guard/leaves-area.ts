import { PANEL_PARAM } from "@/lib/panel/panel";

export type GuardedArea = "page" | "panel";

const RELATIVE_BASE = "http://localhost";

export function leavesArea(href: string, area: GuardedArea, currentHref: string) {
  const target = new URL(href, RELATIVE_BASE);
  const current = new URL(currentHref, RELATIVE_BASE);

  if (area === "page") {
    return target.pathname !== current.pathname;
  }

  return target.searchParams.get(PANEL_PARAM) !== current.searchParams.get(PANEL_PARAM);
}
