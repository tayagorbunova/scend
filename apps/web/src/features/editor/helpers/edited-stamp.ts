import { getStampPanel, type Panel } from "@/lib/panel/panel";
import type { EditedStamp } from "../types/edited-stamp";

export function getFragrance(editedStamp: EditedStamp) {
  if (editedStamp.kind === "new") {
    return editedStamp.fragrance;
  }

  return editedStamp.stamp.fragrance;
}

export function getClosePanel(editedStamp: EditedStamp): Panel | null {
  if (editedStamp.kind === "existing" && editedStamp.stamp.status === "saved") {
    return getStampPanel(editedStamp.stamp);
  }

  return null;
}
