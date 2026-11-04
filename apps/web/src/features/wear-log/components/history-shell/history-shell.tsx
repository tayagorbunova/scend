"use client";

import type { PropsWithChildren } from "react";
import { LeaveGuardProvider, useGuardedLinkClicks } from "@/lib/leave-guard/leave-guard";
import { useClosePanelOnOutsideClick } from "@/lib/panel/use-close-panel-on-outside-click";
import { useFocusOpenerAfterPanel } from "@/lib/panel/use-focus-opener-after-panel";
import { usePanelMode } from "@/lib/panel/use-panel-mode";
import { HISTORY_ROUTE } from "@/lib/routes";
import { findPanelOpener } from "./find-panel-opener";
import styles from "../../styles/history-layout.module.css";

function HistoryFrame({ children }: PropsWithChildren) {
  const { mode } = usePanelMode();
  const handleClickCapture = useGuardedLinkClicks();
  const outsideClickHandlers = useClosePanelOnOutsideClick(mode === "panel", HISTORY_ROUTE);

  useFocusOpenerAfterPanel(mode === "panel", findPanelOpener);

  return (
    <div
      className={styles.page}
      data-mode={mode}
      onClickCapture={handleClickCapture}
      {...outsideClickHandlers}
    >
      {children}
    </div>
  );
}

export function HistoryShell({ children }: PropsWithChildren) {
  return (
    <LeaveGuardProvider>
      <HistoryFrame>{children}</HistoryFrame>
    </LeaveGuardProvider>
  );
}
