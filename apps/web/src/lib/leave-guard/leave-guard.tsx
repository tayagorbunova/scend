"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  use,
  useEffect,
  useRef,
  type MouseEvent,
  type PropsWithChildren,
  type RefObject,
} from "react";

type LeaveHandler = (href: string) => boolean;

const LeaveGuardContext = createContext<RefObject<LeaveHandler | null> | null>(null);

const PRIMARY_BUTTON = 0;

function useLeaveHandlerRef() {
  const handlerRef = use(LeaveGuardContext);

  if (!handlerRef) {
    throw new Error("The leave guard must be used inside LeaveGuardProvider");
  }

  return handlerRef;
}

export function getInternalHref(event: MouseEvent<HTMLElement>) {
  const isPlainClick =
    event.button === PRIMARY_BUTTON &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey;

  if (!isPlainClick || !(event.target instanceof Element)) {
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
  const handlerRef = useRef<LeaveHandler | null>(null);

  return <LeaveGuardContext value={handlerRef}>{children}</LeaveGuardContext>;
}

export function useLeaveGuard(onLeave: LeaveHandler) {
  const handlerRef = useLeaveHandlerRef();

  useEffect(() => {
    handlerRef.current = onLeave;

    return () => {
      handlerRef.current = null;
    };
  }, [handlerRef, onLeave]);
}

export function useCanLeave() {
  const handlerRef = useLeaveHandlerRef();

  return function canLeave(href: string) {
    return !handlerRef.current?.(href);
  };
}

export function useLeave() {
  const canLeave = useCanLeave();
  const router = useRouter();

  return function leave(href: string) {
    if (canLeave(href)) {
      router.push(href);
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
