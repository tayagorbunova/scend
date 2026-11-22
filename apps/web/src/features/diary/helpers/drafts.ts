import type { DiaryEntry, WriteDiaryEntryRequest } from "@scend/contracts";
import type { Draft, DraftPhoto } from "../types/draft";

export const EMPTY_DRAFT: Draft = { text: "", photos: [] };

export function draftFromEntry(entry: DiaryEntry): Draft {
  return {
    text: entry.text,
    photos: entry.photos.map((photo) => ({
      status: "ready",
      key: photo.id,
      previewUrl: photo.url,
      size: { width: photo.width, height: photo.height },
      photo,
    })),
  };
}

export function hasContent(draft: Draft) {
  return draft.text.trim() !== "" || draft.photos.length > 0;
}

export function isSameAsEntry(draft: Draft, entry: DiaryEntry) {
  return (
    draft.text === entry.text &&
    draft.photos.length === entry.photos.length &&
    draft.photos.every((photo, index) => photo.key === entry.photos[index]?.id)
  );
}

export function toWriteRequest(draft: Draft): WriteDiaryEntryRequest {
  return {
    text: draft.text,
    photoImageIds: draft.photos.flatMap((photo) =>
      photo.status === "ready" ? [photo.photo.id] : [],
    ),
  };
}

export function releasePreviews(photos: DraftPhoto[]) {
  for (const photo of photos) {
    if (photo.previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(photo.previewUrl);
    }
  }
}
