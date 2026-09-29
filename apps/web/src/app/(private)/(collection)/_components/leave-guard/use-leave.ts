"use client";

import { useRouter } from "next/navigation";
import { useContext } from "react";
import { LeaveGuardContext } from "./leave-guard-context";

export function useLeave() {
  const leaveHandlerRef = useContext(LeaveGuardContext);
  const router = useRouter();

  return function leave(href: string) {
    if (leaveHandlerRef?.current?.(href)) {
      return;
    }

    router.push(href);
  };
}
