import type { DiaryEntry, Stamp, WriteDiaryEntryRequest } from "@scend/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/api-error";
import { deleteDiaryEntry, postDiaryEntry, putDiaryEntry } from "../../helpers/diary-api";
import { diaryEntriesQuery } from "../../helpers/diary-entries-query";
import { preloadPhotos } from "../../helpers/preload-photos";

export type DiaryWrite =
  | { kind: "post"; request: WriteDiaryEntryRequest }
  | { kind: "save"; id: DiaryEntry["id"]; request: WriteDiaryEntryRequest }
  | { kind: "delete"; id: DiaryEntry["id"] };

async function deleteIfPresent(stampId: Stamp["id"], id: DiaryEntry["id"]) {
  try {
    await deleteDiaryEntry(stampId, id);
  } catch (error) {
    if (!(error instanceof ApiError && error.code === "DIARY_ENTRY_NOT_FOUND")) {
      throw error;
    }
  }
}

async function withPhotosLoaded(entry: DiaryEntry) {
  await preloadPhotos(entry.photos);

  return entry;
}

export function useDiaryWrite(stampId: Stamp["id"]) {
  const queryClient = useQueryClient();
  const query = diaryEntriesQuery(stampId);

  async function writeEntry(write: DiaryWrite) {
    switch (write.kind) {
      case "post":
        return withPhotosLoaded(await postDiaryEntry(stampId, write.request));
      case "save":
        return withPhotosLoaded(await putDiaryEntry(stampId, write.id, write.request));
      case "delete":
        await deleteIfPresent(stampId, write.id);
        return null;
    }
  }

  function updateCachedEntries(entry: DiaryEntry | null, write: DiaryWrite) {
    queryClient.setQueryData(query.queryKey, (list) => {
      if (!list) {
        return list;
      }

      if (write.kind === "delete") {
        return { items: list.items.filter((item) => item.id !== write.id) };
      }

      if (!entry) {
        return list;
      }

      if (write.kind === "post") {
        return { items: [entry, ...list.items] };
      }

      return { items: list.items.map((item) => (item.id === entry.id ? entry : item)) };
    });
  }

  return useMutation({ mutationFn: writeEntry, onSuccess: updateCachedEntries });
}
