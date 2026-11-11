import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export type FindPanelOpener = (panelPath: string) => HTMLElement | null;

type Input = "keyboard" | "pointer";

function isFocusLost() {
  return document.activeElement === null || document.activeElement === document.body;
}

export function useFocusOpenerAfterPanel(isPanelOpen: boolean, findOpener: FindPanelOpener) {
  const pathname = usePathname();
  const panelPathRef = useRef<string | null>(null);
  const lastInputRef = useRef<Input>("pointer");

  useEffect(() => {
    function noteKeyboard() {
      lastInputRef.current = "keyboard";
    }

    function notePointer() {
      lastInputRef.current = "pointer";
    }

    document.addEventListener("keydown", noteKeyboard, true);
    document.addEventListener("pointerdown", notePointer, true);

    return () => {
      document.removeEventListener("keydown", noteKeyboard, true);
      document.removeEventListener("pointerdown", notePointer, true);
    };
  }, []);

  useEffect(() => {
    if (isPanelOpen) {
      panelPathRef.current = pathname;
      return;
    }

    const panelPath = panelPathRef.current;

    panelPathRef.current = null;

    if (!panelPath || !isFocusLost() || lastInputRef.current !== "keyboard") {
      return;
    }

    findOpener(panelPath)?.focus();
  }, [isPanelOpen, pathname, findOpener]);
}
