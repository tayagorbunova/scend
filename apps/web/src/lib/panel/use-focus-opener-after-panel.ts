import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { isFocusLost } from "../is-focus-lost";
import { PANEL_PARAM, readPanel, writePanel } from "./panel";

type Input = "keyboard" | "pointer";

const CREATING_PANELS = [
  writePanel({ kind: "new-stamp" }),
  writePanel({ kind: "wear", wear: { kind: "new" } }),
];

function findOpenerOf(panelValue: string) {
  return document.querySelector<HTMLElement>(
    `a[href$="?${PANEL_PARAM}=${CSS.escape(panelValue)}"]`,
  );
}

function findPanelOpener(panelValue: string) {
  const segments = panelValue.split("/");
  const openedPanels = segments.map((_, index) =>
    segments.slice(0, segments.length - index).join("/"),
  );

  for (const opened of [...openedPanels, ...CREATING_PANELS]) {
    const opener = findOpenerOf(opened);

    if (opener) {
      return opener;
    }
  }

  return null;
}

export function useFocusOpenerAfterPanel() {
  const panelValue = useSearchParams().get(PANEL_PARAM);
  const isPanelOpen = readPanel(panelValue) !== null;
  const openPanelRef = useRef<string | null>(null);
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
      openPanelRef.current = panelValue;
      return;
    }

    const closedPanel = openPanelRef.current;

    openPanelRef.current = null;

    if (!closedPanel || !isFocusLost() || lastInputRef.current !== "keyboard") {
      return;
    }

    findPanelOpener(closedPanel)?.focus();
  }, [isPanelOpen, panelValue]);
}
