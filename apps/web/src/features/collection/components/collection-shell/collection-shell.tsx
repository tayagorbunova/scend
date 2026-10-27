"use client";

import type { PropsWithChildren } from "react";
import { LeaveGuardProvider, useGuardedLinkClicks } from "@/lib/leave-guard/leave-guard";
import { useCloseEditorOnOutsideClick } from "./use-close-editor-on-outside-click";
import { useCollectionModes } from "./use-collection-modes";
import { useFocusOpenerAfterEditor } from "./use-focus-opener-after-editor";
import styles from "../../styles/collection-layout.module.css";

function CollectionFrame({ children }: PropsWithChildren) {
  const { mode, previousMode } = useCollectionModes();
  const handleClickCapture = useGuardedLinkClicks();
  const outsideClickHandlers = useCloseEditorOnOutsideClick(mode === "editor");

  useFocusOpenerAfterEditor(mode === "editor");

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
