import "server-only";

import type { Folder } from "@scend/contracts";
import type { Metadata } from "next";
import { getFolder } from "./get-folders";

export async function getFolderMetadata(id: Folder["id"]): Promise<Metadata> {
  const folder = await getFolder(id);

  return { title: folder.name };
}

export async function getEditFolderMetadata(id: Folder["id"]): Promise<Metadata> {
  const folder = await getFolder(id);

  return { title: `Edit ${folder.name}` };
}
