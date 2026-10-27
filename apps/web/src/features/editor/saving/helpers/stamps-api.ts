import type {
  CreateStampRequest,
  Stamp,
  UpdateStampRequest,
  UploadedStampPicture,
} from "@scend/contracts";
import { requestFromBrowser } from "@/lib/api/request-from-browser";

export function uploadStampPicture(picture: Blob) {
  const form = new FormData();
  form.append("file", picture, "stamp.webp");

  return requestFromBrowser<UploadedStampPicture>("/images/stamp-pictures", {
    method: "POST",
    body: form,
  });
}

export function createStamp(request: CreateStampRequest) {
  return requestFromBrowser<Stamp>("/stamps", { method: "POST", json: request });
}

export function updateStamp(id: Stamp["id"], request: UpdateStampRequest) {
  return requestFromBrowser<Stamp>(`/stamps/${id}`, { method: "PATCH", json: request });
}

export function deleteStamp(id: Stamp["id"]) {
  return requestFromBrowser<undefined>(`/stamps/${id}`, { method: "DELETE" });
}
