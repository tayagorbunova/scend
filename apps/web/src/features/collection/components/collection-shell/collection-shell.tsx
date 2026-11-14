"use client";

import { useSelectedLayoutSegments } from "next/navigation";
import type { PropsWithChildren } from "react";
import { FocusAfterNavigationProvider } from "@/lib/focus-after-navigation";
import { useGuardedLinkClicks } from "@/lib/leave-guard/leave-guard";
import { PanelReturnProvider } from "@/lib/panel/panel-return";
import { useClosePanelOnOutsideClick } from "@/lib/panel/use-close-panel-on-outside-click";
import { useFocusOpenerAfterPanel } from "@/lib/panel/use-focus-opener-after-panel";
import { usePanelMode } from "@/lib/panel/use-panel-mode";
import { COLLECTION_ROUTE } from "@/lib/routes";
import { findPanelOpener } from "./find-panel-opener";
import styles from "../../styles/collection-layout.module.css";

function isRouteGroup(segment: string) {
  return segment.startsWith("(");
}

function useOpenFolderHref() {
  const segments = useSelectedLayoutSegments("grid").filter((segment) => !isRouteGroup(segment));
  const gridPath = `/${segments.join("/")}`;

  return gridPath.startsWith(COLLECTION_ROUTE) ? gridPath : COLLECTION_ROUTE;
}

export function CollectionShell({ children }: PropsWithChildren) {
  const { mode, previousMode } = usePanelMode();
  const handleClickCapture = useGuardedLinkClicks();
  const folderHref = useOpenFolderHref();
  const outsideClickHandlers = useClosePanelOnOutsideClick(mode === "panel", folderHref);

  useFocusOpenerAfterPanel(mode === "panel", findPanelOpener);

  return (
    <PanelReturnProvider href={folderHref}>
      <FocusAfterNavigationProvider>
        <div
          className={styles.page}
          data-mode={mode}
          data-previous-mode={previousMode}
          onClickCapture={handleClickCapture}
          {...outsideClickHandlers}
        >
          {children}
        </div>
      </FocusAfterNavigationProvider>
    </PanelReturnProvider>
  );
}
