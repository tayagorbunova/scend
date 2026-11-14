"use client";

import {
  createContext,
  use,
  useEffect,
  useRef,
  type PropsWithChildren,
  type RefObject,
} from "react";

const FocusAfterNavigationContext = createContext<RefObject<string | null> | null>(null);

function useRequestedTargetRef() {
  const targetRef = use(FocusAfterNavigationContext);

  if (!targetRef) {
    throw new Error("Focus after navigation must be used inside FocusAfterNavigationProvider");
  }

  return targetRef;
}

export function FocusAfterNavigationProvider({ children }: PropsWithChildren) {
  const targetRef = useRef<string | null>(null);

  return <FocusAfterNavigationContext value={targetRef}>{children}</FocusAfterNavigationContext>;
}

export function useRequestFocusAfterNavigation() {
  const targetRef = useRequestedTargetRef();

  return function requestFocus(target: string) {
    targetRef.current = target;
  };
}

export function useFocusWhenRequested(target: string, elementRef: RefObject<HTMLElement | null>) {
  const targetRef = useRequestedTargetRef();

  useEffect(() => {
    if (targetRef.current === target) {
      targetRef.current = null;
      elementRef.current?.focus();
    }
  }, [targetRef, target, elementRef]);
}
