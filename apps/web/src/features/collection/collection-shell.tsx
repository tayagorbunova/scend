"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import type { PropsWithChildren } from "react";
import { LeaveGuardProvider, useGuardedLinkClicks } from "@/lib/leave-guard/leave-guard";
import { useCloseEditorOnOutsideClick } from "./use-close-editor-on-outside-click";
import styles from "./collection-layout.module.css";

const EDITOR_SEGMENT = "editor";

function CollectionFrame({ children }: PropsWithChildren) {
  const segment = useSelectedLayoutSegment();
  const isEditorOpen = segment === EDITOR_SEGMENT;
  const handleClickCapture = useGuardedLinkClicks();
  const outsideClickHandlers = useCloseEditorOnOutsideClick(isEditorOpen);
  let mode = "collection";

  if (isEditorOpen) {
    mode = "editor";
  }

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

export function CollectionShell({ children }: PropsWithChildren) {
  return (
    <LeaveGuardProvider>
      <CollectionFrame>{children}</CollectionFrame>
    </LeaveGuardProvider>
  );
}
