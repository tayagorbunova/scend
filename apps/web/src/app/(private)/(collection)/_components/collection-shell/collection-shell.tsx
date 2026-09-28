"use client";

import type { PropsWithChildren } from "react";
import { LeaveGuardProvider } from "../leave-guard";
import { useCollectionModes } from "./use-collection-modes";

type CollectionShellProps = PropsWithChildren<{
  className: string;
}>;

export default function CollectionShell({ className, children }: CollectionShellProps) {
  const { mode, previousMode } = useCollectionModes();

  return (
    <LeaveGuardProvider>
      <div className={className} data-mode={mode} data-previous-mode={previousMode}>
        {children}
      </div>
    </LeaveGuardProvider>
  );
}
