import { useEffect, useRef } from "react";

function isFocusLost() {
  return document.activeElement === null || document.activeElement === document.body;
}

export function useReturnFocus(isShown: boolean) {
  const returnTargetRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isShown) {
      returnTargetRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      return;
    }

    const returnTarget = returnTargetRef.current;

    returnTargetRef.current = null;

    if (returnTarget?.isConnected && isFocusLost()) {
      returnTarget.focus();
    }
  }, [isShown]);
}
