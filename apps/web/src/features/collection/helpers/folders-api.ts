import type { Folder } from "@scend/contracts";
import { requestFromBrowser } from "@/lib/api/request-from-browser";

export function deleteFolder(id: Folder["id"]) {
  return requestFromBrowser<undefined>(`/folders/${id}`, { method: "DELETE" });
}
