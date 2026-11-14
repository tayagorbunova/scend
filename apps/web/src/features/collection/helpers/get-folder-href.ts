import type { Folder } from "@scend/contracts";
import { FOLDERS_ROUTE } from "@/lib/routes";

export const EDIT_FOLDER_SEGMENT = "edit";

export function getFolderHref(id: Folder["id"]) {
  return `${FOLDERS_ROUTE}/${id}`;
}

export function getEditFolderHref(id: Folder["id"]) {
  return `${getFolderHref(id)}/${EDIT_FOLDER_SEGMENT}`;
}
