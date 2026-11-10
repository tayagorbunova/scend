import { STAMP, daysAgo } from "@/features/wear-log/mock-wears";
import type { Draft } from "./draft";

export type SaveStatus = "idle" | "pending" | "error";

export type DeleteStatus = "idle" | "confirming" | "pending" | "error";

// Everything a state seeds; the panel stays interactive from there.
export type Scenario = {
  load: "ready" | "loading" | "not-found";
  isEditing: boolean;
  draft: Draft;
  open: "none" | "picker" | "date";
  query: string;
  collection: "full" | "empty";
  hasRecent: boolean;
  save: SaveStatus;
  delete: DeleteStatus;
  isLeavePromptOpen: boolean;
  // Layers this many stamps from the start of the mock collection instead of the draft's own.
  layerCount: number | null;
};

const EMPTY_ANSWERS: Draft["answers"] = { timesOfDay: [], occasions: [], moods: [], weather: [], temperatures: [] };

export const EMPTY_DRAFT: Draft = { date: daysAgo(0), stampIds: [], answers: EMPTY_ANSWERS, note: "" };

export const FILLED_DRAFT: Draft = {
  date: daysAgo(0),
  stampIds: [STAMP.baccarat, STAMP.oud],
  answers: { ...EMPTY_ANSWERS, timesOfDay: ["evening"], occasions: ["date"], moods: ["romantic", "confident"], weather: ["cloudy"], temperatures: ["mild"] },
  note: "Layered for dinner at Rua da Rosa. Got asked what I was wearing twice.",
};

const EDITED_DRAFT: Draft = {
  date: daysAgo(3),
  stampIds: [STAMP.bleu],
  answers: { ...EMPTY_ANSWERS, timesOfDay: ["morning"], occasions: ["work"], moods: ["tired"], weather: ["rainy", "windy"], temperatures: ["cold"] },
  note: "Needed something clean for a long Monday.",
};

const BASE: Scenario = {
  load: "ready",
  isEditing: false,
  draft: EMPTY_DRAFT,
  open: "none",
  query: "",
  collection: "full",
  hasRecent: true,
  save: "idle",
  delete: "idle",
  isLeavePromptOpen: false,
  layerCount: null,
};

const EDITING: Scenario = { ...BASE, isEditing: true, draft: EDITED_DRAFT };

export const SCENARIOS: Record<string, Scenario> = {
  default: BASE,
  picking: { ...BASE, open: "picker" },
  "search-empty": { ...BASE, open: "picker", query: "Lost Cherry Extrait" },
  "first-wear": { ...BASE, open: "picker", hasRecent: false },
  "no-stamps": { ...BASE, open: "picker", collection: "empty", hasRecent: false },
  calendar: { ...BASE, open: "date" },
  filled: { ...BASE, draft: FILLED_DRAFT },
  layered: { ...BASE, draft: FILLED_DRAFT, layerCount: 20 },
  saving: { ...BASE, draft: FILLED_DRAFT, save: "pending" },
  "save-failed": { ...BASE, draft: FILLED_DRAFT, save: "error" },
  "leave-prompt": { ...BASE, draft: FILLED_DRAFT, isLeavePromptOpen: true },
  editing: EDITING,
  "delete-confirm": { ...EDITING, delete: "confirming" },
  deleting: { ...EDITING, delete: "pending" },
  "delete-failed": { ...EDITING, delete: "error" },
  loading: { ...EDITING, load: "loading" },
  "not-found": { ...EDITING, load: "not-found" },
  stress: BASE,
};
