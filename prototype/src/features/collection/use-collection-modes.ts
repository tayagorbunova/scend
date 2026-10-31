import { usePathname, useSelectedLayoutSegment } from "next/navigation";
import { useState } from "react";

const PANEL_SEGMENTS = new Set(["editor", "fragrance"]);

type CollectionMode = "collection" | "editor";

type LastNavigation = {
  pathname: string;
  mode: CollectionMode;
  previousMode: CollectionMode;
};

export function useCollectionModes() {
  const pathname = usePathname();
  const segment = useSelectedLayoutSegment();
  let mode: CollectionMode = "collection";

  if (segment !== null && PANEL_SEGMENTS.has(segment)) {
    mode = "editor";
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
