import { MOCK_ENTRIES, PHOTOS, type DiaryEntry, type DiaryPhoto } from "./mock-entries";

export type DraftPhoto = DiaryPhoto & { status: "uploading" | "ready" | "failed" };

export type Draft = {
  text: string;
  photos: DraftPhoto[];
};

export type WriteStatus = "idle" | "pending" | "error";

export type Scenario = {
  load: "ready" | "loading" | "error";
  entries: DiaryEntry[];
  draft: Draft;
  postStatus: WriteStatus;
  editing: { id: DiaryEntry["id"]; draft: Draft; status: WriteStatus } | null;
  deleting: { id: DiaryEntry["id"]; status: "confirming" | "pending" | "error" } | null;
  isLeavePromptOpen: boolean;
};

export const EMPTY_DRAFT: Draft = { text: "", photos: [] };

const WRITING_TEXT = "Wore it to the office. Softer than I remembered, and nobody said anything, which I liked.";

function ready(photo: DiaryPhoto): DraftPhoto {
  return { ...photo, status: "ready" };
}

export function draftFromEntry(entry: DiaryEntry): Draft {
  return { text: entry.text, photos: entry.photos.map(ready) };
}

const BASE: Scenario = {
  load: "ready",
  entries: MOCK_ENTRIES,
  draft: EMPTY_DRAFT,
  postStatus: "idle",
  editing: null,
  deleting: null,
  isLeavePromptOpen: false,
};

const EDITED_ENTRY = MOCK_ENTRIES[1]!;

const MANY_PHOTOS_ENTRY: DiaryEntry = {
  id: "many-photos",
  addedAt: "2026-11-01",
  text: "Whole weekend in Sintra, it was on every day.",
  photos: [PHOTOS.seaside, PHOTOS.street, PHOTOS.sunset, PHOTOS.flowers, PHOTOS.tiles, PHOTOS.cityEvening, PHOTOS.candles],
};

const EDITING_DRAFT: Draft = {
  text: `${EDITED_ENTRY.text}\nShe ordered the same dessert as me.`,
  photos: EDITED_ENTRY.photos.slice(0, 2).map(ready),
};

export const SCENARIOS: Record<string, Scenario> = {
  default: BASE,
  empty: { ...BASE, entries: [] },
  one: { ...BASE, entries: [EDITED_ENTRY] },
  writing: { ...BASE, draft: { text: WRITING_TEXT, photos: [] } },
  "photo-uploading": {
    ...BASE,
    draft: { text: WRITING_TEXT, photos: [ready(PHOTOS.bottleTable), { ...PHOTOS.shelf, status: "uploading" }] },
  },
  "photo-failed": {
    ...BASE,
    draft: { text: WRITING_TEXT, photos: [ready(PHOTOS.bottleTable), { ...PHOTOS.shelf, status: "failed" }] },
  },
  "many-photos": {
    ...BASE,
    entries: [MANY_PHOTOS_ENTRY, ...MOCK_ENTRIES],
    draft: {
      text: WRITING_TEXT,
      photos: [
        PHOTOS.bottleTable,
        PHOTOS.shelf,
        PHOTOS.flowers,
        PHOTOS.sunset,
        PHOTOS.gift,
        PHOTOS.tiles,
        PHOTOS.candles,
        PHOTOS.seaside,
      ].map(ready),
    },
  },
  posting: { ...BASE, draft: { text: WRITING_TEXT, photos: [ready(PHOTOS.bottleTable)] }, postStatus: "pending" },
  "post-failed": { ...BASE, draft: { text: WRITING_TEXT, photos: [ready(PHOTOS.bottleTable)] }, postStatus: "error" },
  editing: { ...BASE, editing: { id: EDITED_ENTRY.id, draft: EDITING_DRAFT, status: "idle" } },
  "edit-saving": { ...BASE, editing: { id: EDITED_ENTRY.id, draft: EDITING_DRAFT, status: "pending" } },
  "edit-failed": { ...BASE, editing: { id: EDITED_ENTRY.id, draft: EDITING_DRAFT, status: "error" } },
  "delete-confirm": { ...BASE, deleting: { id: EDITED_ENTRY.id, status: "confirming" } },
  deleting: { ...BASE, deleting: { id: EDITED_ENTRY.id, status: "pending" } },
  "delete-failed": { ...BASE, deleting: { id: EDITED_ENTRY.id, status: "error" } },
  "leave-prompt": { ...BASE, draft: { text: WRITING_TEXT, photos: [] }, isLeavePromptOpen: true },
  loading: { ...BASE, load: "loading" },
  "load-failed": { ...BASE, load: "error" },
};
