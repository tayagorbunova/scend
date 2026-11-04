"use client";

import type { PropsWithChildren } from "react";
import { LeaveGuardProvider, useGuardedLinkClicks } from "@/lib/leave-guard/leave-guard";
import { useClosePanelOnOutsideClick } from "@/lib/panel/use-close-panel-on-outside-click";
import { useFocusOpenerAfterPanel } from "@/lib/panel/use-focus-opener-after-panel";
import { usePanelMode } from "@/lib/panel/use-panel-mode";
import { COLLECTION_ROUTE } from "@/lib/routes";
import { findPanelOpener } from "./find-panel-opener";
import styles from "../../styles/collection-layout.module.css";

function CollectionFrame({ children }: PropsWithChildren) {
  const { mode, previousMode } = usePanelMode();
  const handleClickCapture = useGuardedLinkClicks();
  const outsideClickHandlers = useClosePanelOnOutsideClick(mode === "panel", COLLECTION_ROUTE);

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

export function CollectionShell({ children }: PropsWithChildren) {
  return (
    <LeaveGuardProvider>
      <CollectionFrame>{children}</CollectionFrame>
    </LeaveGuardProvider>
  );
}
