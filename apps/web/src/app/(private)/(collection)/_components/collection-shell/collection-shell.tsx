"use client";

import type { PropsWithChildren } from "react";
import { LeaveGuardProvider } from "../leave-guard";
import { useCloseEditorOnOutsideClick } from "./use-close-editor-on-outside-click";
import { useCollectionModes } from "./use-collection-modes";

type CollectionShellProps = PropsWithChildren<{
  className: string;
}>;

function CollectionFrame({ className, children }: CollectionShellProps) {
  const { mode, previousMode } = useCollectionModes();
  const outsideClickHandlers = useCloseEditorOnOutsideClick(mode);

  return (
    <div
      className={className}
      data-mode={mode}
      data-previous-mode={previousMode}
      {...outsideClickHandlers}
    >
      {children}
    </div>
  );
}

export default function CollectionShell({ className, children }: CollectionShellProps) {
  return (
    <LeaveGuardProvider>
      <CollectionFrame className={className}>{children}</CollectionFrame>
    </LeaveGuardProvider>
  );
}
