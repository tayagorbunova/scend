import { useEffect, useRef } from "react";
import { isFocusLost } from "@/lib/is-focus-lost";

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
