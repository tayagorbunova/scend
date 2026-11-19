import { useEffect, useState } from "react";
import { useLocationKey } from "@/lib/navigation/use-location-key";

type HoverPause = {
  location: string;
  isPaused: boolean;
};

export function useHoverPausedAfterNavigation() {
  const location = useLocationKey();
  const [hoverPause, setHoverPause] = useState<HoverPause>({ location, isPaused: false });

  if (hoverPause.location !== location) {
    setHoverPause({ location, isPaused: true });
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
