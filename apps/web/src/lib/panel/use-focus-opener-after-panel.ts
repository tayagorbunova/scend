import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export type FindPanelOpener = (panelPath: string) => HTMLElement | null;

function isFocusLost() {
  return document.activeElement === null || document.activeElement === document.body;
}

export function useFocusOpenerAfterPanel(isPanelOpen: boolean, findOpener: FindPanelOpener) {
  const pathname = usePathname();
  const panelPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (isPanelOpen) {
      panelPathRef.current = pathname;
      return;
    }

    const panelPath = panelPathRef.current;

    panelPathRef.current = null;

    if (!panelPath || !isFocusLost()) {
      return;
    }

    findOpener(panelPath)?.focus();
  }, [isPanelOpen, pathname, findOpener]);
}
