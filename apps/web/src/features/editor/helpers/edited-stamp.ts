import { COLLECTION_ROUTE, DRAFTS_ROUTE, FRAGRANCE_ROUTE } from "@/lib/routes";
import type { EditedStamp } from "../types/edited-stamp";

export function getFragrance(editedStamp: EditedStamp) {
  if (editedStamp.kind === "new") {
    return editedStamp.fragrance;
  }

  return editedStamp.stamp.fragrance;
}

export function getSaveHref(editedStamp: EditedStamp) {
  if (editedStamp.kind === "new") {
    return COLLECTION_ROUTE;
  }

  return `${FRAGRANCE_ROUTE}/${editedStamp.stamp.id}`;
}

export function getCloseHref(editedStamp: EditedStamp, returnHref: string) {
  if (editedStamp.kind === "new") {
    return returnHref;
  }

  if (editedStamp.stamp.status === "draft") {
    return DRAFTS_ROUTE;
  }

  return getSaveHref(editedStamp);
}
