import type { DiaryEntryList, Stamp } from "@scend/contracts";
import type { ApiPath } from "@/lib/api/request";
import { requestFromBrowser } from "@/lib/api/request-from-browser";

export function diaryEntriesPath(stampId: Stamp["id"]): ApiPath {
  return `/stamps/${encodeURIComponent(stampId)}/diary-entries`;
}

export function listDiaryEntries(stampId: Stamp["id"], signal: AbortSignal) {
  return requestFromBrowser<DiaryEntryList>(diaryEntriesPath(stampId), { signal });
}
