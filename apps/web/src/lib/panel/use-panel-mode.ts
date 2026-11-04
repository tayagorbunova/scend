import { usePathname, useSelectedLayoutSegment } from "next/navigation";
import { useState } from "react";

const PANEL_SEGMENT = "(panel)";

type PanelMode = "page" | "panel";

type LastNavigation = {
  pathname: string;
  mode: PanelMode;
  previousMode: PanelMode;
};

export function usePanelMode() {
  const pathname = usePathname();
  const segment = useSelectedLayoutSegment();
  let mode: PanelMode = "page";

  if (segment === PANEL_SEGMENT) {
    mode = "panel";
  }

  const [lastNavigation, setLastNavigation] = useState<LastNavigation>({
    pathname,
    mode,
    previousMode: mode,
  });

  if (lastNavigation.pathname !== pathname) {
    setLastNavigation({ pathname, mode, previousMode: lastNavigation.mode });
  }

  return { mode, previousMode: lastNavigation.previousMode };
}
