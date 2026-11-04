import type { Exploration } from "../types.ts";

export const scendDiary: Exploration = {
  id: "scend-diary",
  title: "Scend diary",
  place: { kind: "replica", path: "/fragrance/8f50a1c4-684b-49ad-8aaa-066898fa3ff2" },
  stage: {
    kind: "states",
    controls: {
      entryGap: { kind: "range", label: "Entry gap", min: 1, max: 4, step: 0.25, unit: "rem", default: 2 },
      photoHeight: { kind: "range", label: "Photo height", min: 6, max: 20, step: 0.5, unit: "rem", default: 12 },
      photoGap: { kind: "range", label: "Photo gap", min: 0, max: 16, step: 1, unit: "px", default: 6 },
      photoRadius: { kind: "range", label: "Photo radius", min: 0, max: 16, step: 1, unit: "px", default: 6 },
      dateStyle: { kind: "choice", label: "Date", options: ["Muted", "Mono", "Small caps"], default: "Muted" },
    },
    states: [
      { id: "default", name: "Default" },
      { id: "empty", name: "Empty" },
      { id: "one", name: "One entry" },
      { id: "writing", name: "Writing" },
      { id: "photo-uploading", name: "Photo uploading" },
      { id: "photo-failed", name: "Photo failed" },
      { id: "many-photos", name: "Many photos" },
      { id: "posting", name: "Posting" },
      { id: "post-failed", name: "Post failed" },
      { id: "editing", name: "Editing" },
      { id: "edit-saving", name: "Saving edit" },
      { id: "edit-failed", name: "Edit failed" },
      { id: "delete-confirm", name: "Delete confirm" },
      { id: "deleting", name: "Deleting" },
      { id: "delete-failed", name: "Delete failed" },
      { id: "leave-prompt", name: "Leave prompt" },
      { id: "loading", name: "Loading" },
      { id: "load-failed", name: "Load failed" },
      { id: "stress", name: "Stress" },
    ],
  },
};
