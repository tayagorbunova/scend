import { EDITOR_ROUTE, FRAGRANCE_ROUTE } from "@/lib/routes";

export function findPanelOpener(panelPath: string) {
  const stampId = panelPath.split("/")[2];
  const stampLink = stampId
    ? document.querySelector<HTMLElement>(
        `a[href="${CSS.escape(`${FRAGRANCE_ROUTE}/${stampId}`)}"]`,
      )
    : null;

  return stampLink ?? document.querySelector<HTMLElement>(`a[href="${EDITOR_ROUTE}"]`);
}
