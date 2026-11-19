import type { Stamp } from "@scend/contracts";
import { editedStampQuery, savedStampsQuery, stampQuery } from "@/lib/stamps/stamp-queries";
import type { Panel } from "./panel";

export type PanelData =
  | { kind: "stamp"; id: Stamp["id"] }
  | { kind: "edited-stamp"; id: Stamp["id"] }
  | { kind: "saved-stamps" };

export function getPanelData(panel: Panel): PanelData[] {
  switch (panel.kind) {
    case "fragrance":
      if (panel.view === "log") {
        return [{ kind: "stamp", id: panel.id }, { kind: "saved-stamps" }];
      }

      return [{ kind: "stamp", id: panel.id }];
    case "fragrance-wear":
      return [{ kind: "stamp", id: panel.id }, { kind: "saved-stamps" }];
    case "stamp":
      return [{ kind: "edited-stamp", id: panel.id }];
    case "wear":
      return [{ kind: "saved-stamps" }];
    case "new-stamp":
      return [];
  }
}

export function getPanelDataKey(data: PanelData) {
  switch (data.kind) {
    case "stamp":
      return stampQuery(data.id).queryKey;
    case "edited-stamp":
      return editedStampQuery(data.id).queryKey;
    case "saved-stamps":
      return savedStampsQuery().queryKey;
  }
}
