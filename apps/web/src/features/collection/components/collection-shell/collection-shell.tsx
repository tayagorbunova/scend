"use client";

import { useSelectedLayoutSegments } from "next/navigation";
import type { PropsWithChildren } from "react";
import { useGuardedLinkClicks } from "@/lib/leave-guard/leave-guard";
import { useClosePanelOnOutsideClick } from "@/lib/panel/use-close-panel-on-outside-click";
import { useFocusOpenerAfterPanel } from "@/lib/panel/use-focus-opener-after-panel";
import { usePanelMode } from "@/lib/panel/use-panel-mode";
import { COLLECTION_ROUTE, DRAFTS_ROUTE } from "@/lib/routes";
import { findPanelOpener } from "./find-panel-opener";
import styles from "../../styles/collection-layout.module.css";

export function CollectionShell({ children }: PropsWithChildren) {
  const { mode, previousMode } = usePanelMode();
  const handleClickCapture = useGuardedLinkClicks();
  const isDraftsOpen = `/${useSelectedLayoutSegments("grid").join("/")}`.endsWith(DRAFTS_ROUTE);
  const folderHref = isDraftsOpen ? DRAFTS_ROUTE : COLLECTION_ROUTE;
  const outsideClickHandlers = useClosePanelOnOutsideClick(mode === "panel", folderHref);

  useFocusOpenerAfterPanel(mode === "panel", findPanelOpener);

  return (
    <div
      className={styles.page}
      data-mode={mode}
      data-previous-mode={previousMode}
      onClickCapture={handleClickCapture}
      {...outsideClickHandlers}
    >
      {children}
    </div>
  );
}
