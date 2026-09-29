"use client";

import { useContext, useEffect } from "react";
import { LeaveGuardContext, type LeaveHandler } from "./leave-guard-context";

export function useLeaveGuard(onLeave: LeaveHandler) {
  const leaveHandlerRef = useContext(LeaveGuardContext);

  useEffect(() => {
    if (!leaveHandlerRef) {
      return;
    }

    leaveHandlerRef.current = onLeave;

    return () => {
      leaveHandlerRef.current = null;
    };
  }, [leaveHandlerRef, onLeave]);
}
