"use client";

import type { ComponentProps, PropsWithChildren } from "react";
import { useGuardedLinkClicks } from "@/lib/leave-guard/leave-guard";
import { usePanelHref } from "@/lib/panel/use-panel";
import { useClosePanelOnOutsideClick } from "@/lib/panel/use-close-panel-on-outside-click";
import { useFocusOpenerAfterPanel } from "@/lib/panel/use-focus-opener-after-panel";
import { usePanelMode } from "@/lib/panel/use-panel-mode";

type PanelPageProps = PropsWithChildren<{
  className: ComponentProps<"div">["className"];
}>;

export function PanelPage({ className, children }: PanelPageProps) {
  const { mode, previousMode, width } = usePanelMode();
  const handleClickCapture = useGuardedLinkClicks();
  const closeHref = usePanelHref()(null);
  const outsideClickHandlers = useClosePanelOnOutsideClick(mode === "panel", closeHref);

  useFocusOpenerAfterPanel();

  return (
    <div
      className={className}
      data-mode={mode}
      data-previous-mode={previousMode}
      data-panel-width={width}
      onClickCapture={handleClickCapture}
      {...outsideClickHandlers}
    >
      {children}
    </div>
  );
}
