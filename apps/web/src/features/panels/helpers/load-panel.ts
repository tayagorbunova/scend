import "server-only";

import { loadEditedStamp, loadSavedStamps, loadStamp } from "@/features/collection/server";
import type { Panel } from "@/lib/panel/panel";
import { getPanelData, type PanelData } from "@/lib/panel/panel-data";
import type { ServerLoad } from "@/lib/query/prefetched-queries";

function loadPanelData(data: PanelData) {
  switch (data.kind) {
    case "stamp":
      return loadStamp(data.id);
    case "edited-stamp":
      return loadEditedStamp(data.id);
    case "saved-stamps":
      return loadSavedStamps();
  }
}

export function loadPanel(panel: Panel | null): ServerLoad[] {
  if (!panel) {
    return [];
  }

  return getPanelData(panel).map(loadPanelData);
}
