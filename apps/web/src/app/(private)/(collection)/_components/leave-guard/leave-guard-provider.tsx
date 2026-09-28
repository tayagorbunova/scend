"use client";

import { useRef, type PropsWithChildren } from "react";
import { LeaveGuardContext, type LeaveHandler } from "./leave-guard-context";

export default function LeaveGuardProvider({ children }: PropsWithChildren) {
  const leaveHandlerRef = useRef<LeaveHandler | null>(null);

  return <LeaveGuardContext value={leaveHandlerRef}>{children}</LeaveGuardContext>;
}
