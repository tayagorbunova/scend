import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type HoverPause = {
  pathname: string;
  isPaused: boolean;
};

export function useHoverPausedAfterNavigation() {
  const pathname = usePathname();

  const [hoverPause, setHoverPause] = useState<HoverPause>({ pathname, isPaused: false });

  if (hoverPause.pathname !== pathname) {
    setHoverPause({ pathname, isPaused: true });
  }

  useEffect(() => {
    if (!hoverPause.isPaused) {
      return;
    }

    function resumeHover() {
      setHoverPause((current) => ({ ...current, isPaused: false }));
    }

    window.addEventListener("pointermove", resumeHover, { once: true });

    return () => window.removeEventListener("pointermove", resumeHover);
  }, [hoverPause.isPaused]);

  return hoverPause.isPaused;
}
