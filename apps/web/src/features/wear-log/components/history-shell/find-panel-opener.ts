import { HISTORY_ROUTE } from "@/lib/routes";

export function findPanelOpener(panelPath: string) {
  const wearLink = document.querySelector<HTMLElement>(`a[href="${CSS.escape(panelPath)}"]`);

  return wearLink ?? document.querySelector<HTMLElement>(`a[href="${HISTORY_ROUTE}/new"]`);
}
