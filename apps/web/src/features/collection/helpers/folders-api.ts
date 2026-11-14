import type { Folder, WriteFolderRequest } from "@scend/contracts";
import { requestFromBrowser } from "@/lib/api/request-from-browser";

export function createFolder(request: WriteFolderRequest) {
  return requestFromBrowser<Folder>("/folders", { method: "POST", json: request });
}

export function updateFolder(id: Folder["id"], request: WriteFolderRequest) {
  return requestFromBrowser<Folder>(`/folders/${id}`, { method: "PUT", json: request });
}

export function deleteFolder(id: Folder["id"]) {
  return requestFromBrowser<undefined>(`/folders/${id}`, { method: "DELETE" });
}
