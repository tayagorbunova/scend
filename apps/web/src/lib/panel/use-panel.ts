import { usePathname, useSearchParams } from "next/navigation";
import { hrefWithPanel, PANEL_PARAM, readPanel, type Panel } from "./panel";

export function usePanel() {
  return readPanel(useSearchParams().get(PANEL_PARAM));
}

export function usePanelHref() {
  const pathname = usePathname();

  return function panelHref(panel: Panel | null) {
    return hrefWithPanel(pathname, panel);
  };
}

export function usePageHref() {
  const panel = usePanel();

  return function pageHref(path: string) {
    return hrefWithPanel(path, panel);
  };
}
