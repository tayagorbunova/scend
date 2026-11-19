import { useState } from "react";
import { useLocationKey } from "@/lib/navigation/use-location-key";
import { getPanelWidth } from "./panel";
import { usePanel } from "./use-panel";

type PanelMode = "page" | "panel";

type LastNavigation = {
  location: string;
  mode: PanelMode;
  previousMode: PanelMode;
};

export function usePanelMode() {
  const panel = usePanel();
  const location = useLocationKey();
  let mode: PanelMode = "page";

  if (panel) {
    mode = "panel";
  }

  const [lastNavigation, setLastNavigation] = useState<LastNavigation>({
    location,
    mode,
    previousMode: mode,
  });

  if (lastNavigation.location !== location) {
    setLastNavigation({ location, mode, previousMode: lastNavigation.mode });
  }

  return {
    mode,
    previousMode: lastNavigation.previousMode,
    width: panel ? getPanelWidth(panel) : undefined,
  };
}
