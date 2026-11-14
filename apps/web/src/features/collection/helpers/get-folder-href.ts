import type { Folder } from "@scend/contracts";
import { FOLDERS_ROUTE } from "@/lib/routes";

export function getFolderHref(id: Folder["id"]) {
  return `${FOLDERS_ROUTE}/${id}`;
}

export function getEditFolderHref(id: Folder["id"]) {
  return `${getFolderHref(id)}/edit`;
}
