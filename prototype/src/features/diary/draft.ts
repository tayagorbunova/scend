import type { DiaryEntry, DiaryPhoto, WriteDiaryEntryRequest } from "@scend/contracts";

// Until its upload answers, a photo's id and url are a local preview's; its key stays the same throughout.
export type DraftPhoto = DiaryPhoto & { key: string } & (
    | { status: "ready" }
    | { status: "uploading" | "failed"; file: File }
  );

export type LocalPhoto = Extract<DraftPhoto, { file: File }>;

export type Draft = {
  text: string;
  photos: DraftPhoto[];
};

export type WriteStatus = "idle" | "pending" | "error";

export type DeleteStatus = "confirming" | "pending" | "error";

export const EMPTY_DRAFT: Draft = { text: "", photos: [] };

export function draftFromEntry(entry: DiaryEntry): Draft {
  return { text: entry.text, photos: entry.photos.map((photo) => ({ ...photo, key: photo.id, status: "ready" })) };
}

export function hasContent(draft: Draft) {
  return draft.text.trim() !== "" || draft.photos.length > 0;
}

// Posting waits until every photo is uploaded, so each id is the stored image's.
export function toWriteRequest(draft: Draft): WriteDiaryEntryRequest {
  return { text: draft.text, photoImageIds: draft.photos.map((photo) => photo.id) };
}
