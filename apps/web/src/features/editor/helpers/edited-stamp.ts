import type { EditedStamp } from "../types/edited-stamp";

export function getFragrance(editedStamp: EditedStamp) {
  if (editedStamp.kind === "new") {
    return editedStamp.fragrance;
  }

  return editedStamp.stamp.fragrance;
}
