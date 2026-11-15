import { EDITOR_ROUTE, fragrancePath } from "@/lib/routes";

export function findPanelOpener(panelPath: string) {
  const stampId = panelPath.split("/")[2];
  const stampLink = stampId
    ? document.querySelector<HTMLElement>(`a[href="${CSS.escape(fragrancePath(stampId))}"]`)
    : null;

  return stampLink ?? document.querySelector<HTMLElement>(`a[href="${EDITOR_ROUTE}"]`);
}
