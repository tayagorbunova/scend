import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { EDITOR_ROUTE, FRAGRANCE_ROUTE } from "@/lib/routes";

function isFocusLost() {
  return document.activeElement === null || document.activeElement === document.body;
}

function findOpener(panelPath: string) {
  const stampId = panelPath.split("/")[2];
  const stampLink = stampId
    ? document.querySelector<HTMLElement>(
        `a[href="${CSS.escape(`${FRAGRANCE_ROUTE}/${stampId}`)}"]`,
      )
    : null;

  return stampLink ?? document.querySelector<HTMLElement>(`a[href="${EDITOR_ROUTE}"]`);
}

export function useFocusOpenerAfterEditor(isPanelOpen: boolean) {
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
  }, [isPanelOpen, pathname]);
}
