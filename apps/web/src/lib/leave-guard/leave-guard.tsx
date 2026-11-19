"use client";

import {
  createContext,
  use,
  useEffect,
  useRef,
  type MouseEvent,
  type PropsWithChildren,
  type RefObject,
} from "react";
import { isPlainClick } from "@/lib/navigation/is-plain-click";
import { useNavigate } from "@/lib/navigation/use-navigate";
import { leavesArea, type GuardedArea } from "./leaves-area";

type LeaveHandler = (href: string) => boolean;

const LeaveGuardContext = createContext<RefObject<Set<LeaveHandler>> | null>(null);

function useLeaveHandlersRef() {
  const handlersRef = use(LeaveGuardContext);

  if (!handlersRef) {
    throw new Error("The leave guard must be used inside LeaveGuardProvider");
  }

  return handlersRef;
}

export function getInternalHref(event: MouseEvent<HTMLElement>) {
  if (!isPlainClick(event) || !(event.target instanceof Element)) {
    return null;
  }

  const link = event.target.closest("a[href]");

  if (!(link instanceof HTMLAnchorElement) || link.target === "_blank") {
    return null;
  }

  const url = new URL(link.href);

  if (url.origin !== window.location.origin) {
    return null;
  }

  return `${url.pathname}${url.search}`;
}

export function LeaveGuardProvider({ children }: PropsWithChildren) {
  const handlersRef = useRef(new Set<LeaveHandler>());

  return <LeaveGuardContext value={handlersRef}>{children}</LeaveGuardContext>;
}

export function useLeaveGuard(area: GuardedArea, onLeave: LeaveHandler) {
  const handlersRef = useLeaveHandlersRef();

  useEffect(() => {
    const handlers = handlersRef.current;

    function handleLeave(href: string) {
      return (
        leavesArea(href, area, `${window.location.pathname}${window.location.search}`) &&
        onLeave(href)
      );
    }

    handlers.add(handleLeave);

    return () => {
      handlers.delete(handleLeave);
    };
  }, [handlersRef, area, onLeave]);
}

export function useCanLeave() {
  const handlersRef = useLeaveHandlersRef();

  return function canLeave(href: string) {
    return ![...handlersRef.current].some((handleLeave) => handleLeave(href));
  };
}

export function useLeave() {
  const canLeave = useCanLeave();
  const navigate = useNavigate();

  return function leave(href: string) {
    if (canLeave(href)) {
      navigate(href);
    }
  };
}

export function useGuardedLinkClicks() {
  const canLeave = useCanLeave();

  return function handleClickCapture(event: MouseEvent<HTMLElement>) {
    const href = getInternalHref(event);

    if (href && !canLeave(href)) {
      event.preventDefault();
      event.stopPropagation();
    }
  };
}
