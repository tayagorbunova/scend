"use client";

import Link from "next/link";
import { useContext, type ComponentProps } from "react";
import { LeaveGuardContext } from "./leave-guard-context";

type LinkProps = ComponentProps<typeof Link>;

type GuardedLinkProps = Omit<LinkProps, "href"> & {
  href: string;
};

type NavigateEvent = Parameters<NonNullable<LinkProps["onNavigate"]>>[0];

export default function GuardedLink({ onNavigate, ...props }: GuardedLinkProps) {
  const leaveHandlerRef = useContext(LeaveGuardContext);

  function handleNavigate(event: NavigateEvent) {
    if (leaveHandlerRef?.current?.(props.href)) {
      event.preventDefault();
      return;
    }

    onNavigate?.(event);
  }

  return <Link {...props} onNavigate={handleNavigate} />;
}
