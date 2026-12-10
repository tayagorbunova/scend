import {
  MAX_IMAGE_UPLOAD_BYTES,
  type DiaryEntry,
  type DiaryPhoto,
  type Stamp,
  type WriteDiaryEntryRequest,
} from "@scend/contracts";
import type { ApiPath } from "@/lib/api/request";
import { requestFromBrowser } from "@/lib/api/request-from-browser";
import { diaryEntriesPath } from "@/lib/diary/diary-api";
import { shrinkPhoto } from "@/lib/photos/shrink-photo";

export class DiaryPhotoTooBigError extends Error {
  constructor() {
    super("The photo is still too big after shrinking.");
    this.name = "DiaryPhotoTooBigError";
  }
}

function entryPath(stampId: Stamp["id"], id: DiaryEntry["id"]): ApiPath {
  return `${diaryEntriesPath(stampId)}/${encodeURIComponent(id)}`;
}

export function postDiaryEntry(stampId: Stamp["id"], request: WriteDiaryEntryRequest) {
  return requestFromBrowser<DiaryEntry>(diaryEntriesPath(stampId), {
    method: "POST",
    json: request,
  });
}

export function putDiaryEntry(
  stampId: Stamp["id"],
  id: DiaryEntry["id"],
  request: WriteDiaryEntryRequest,
) {
  return requestFromBrowser<DiaryEntry>(entryPath(stampId, id), { method: "PUT", json: request });
}

export function deleteDiaryEntry(stampId: Stamp["id"], id: DiaryEntry["id"]) {
  return requestFromBrowser<undefined>(entryPath(stampId, id), { method: "DELETE" });
}

export async function uploadDiaryPhoto(file: File) {
  const photo = await shrinkPhoto(file);

  if (photo.size > MAX_IMAGE_UPLOAD_BYTES) {
    throw new DiaryPhotoTooBigError();
  }

  const form = new FormData();
  form.append("file", photo, photo.name);

  return requestFromBrowser<DiaryPhoto>("/images/diary-photos", { method: "POST", body: form });
}
