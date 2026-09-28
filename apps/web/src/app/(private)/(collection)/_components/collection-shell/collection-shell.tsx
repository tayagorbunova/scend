"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import type { PropsWithChildren } from "react";
import { LeaveGuardProvider } from "../leave-guard";

type CollectionShellProps = PropsWithChildren<{
  className: string;
}>;

type CollectionMode = "collection" | "editor";

export default function CollectionShell({ className, children }: CollectionShellProps) {
  const segment = useSelectedLayoutSegment();

  let mode: CollectionMode = "collection";

  if (segment === "editor") {
    mode = "editor";
  }

  return (
    <LeaveGuardProvider>
      <div className={className} data-mode={mode}>
        {children}
      </div>
    </LeaveGuardProvider>
  );
}
