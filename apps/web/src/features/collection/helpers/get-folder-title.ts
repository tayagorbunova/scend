import "server-only";

import type { Folder } from "@scend/contracts";
import { getFolder } from "./get-folders";

export async function getFolderTitle(id: Folder["id"]) {
  return (await getFolder(id)).name;
}

export async function getEditFolderTitle(id: Folder["id"]) {
  return `Edit ${await getFolderTitle(id)}`;
}
