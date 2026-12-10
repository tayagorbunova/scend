import type { Exploration } from "../types.ts";

export const diaryPhotos: Exploration = {
  id: "diary-photos",
  title: "Photo previews",
  place: { kind: "lab" },
  stage: {
    kind: "states",
    controls: {
      height: { kind: "range", label: "Photo height", min: 4, max: 9, step: 0.25, unit: "rem", default: 6 },
      chip: { kind: "range", label: "Chip", min: 1.5, max: 2.25, step: 0.0625, unit: "rem", default: 1.625 },
      veil: { kind: "range", label: "Chip darkness", min: 55, max: 90, step: 5, unit: "%", default: 55 },
      icon: { kind: "choice", label: "Icon", options: ["Bin", "Cross"], default: "Bin" },
    },
    states: [
      { id: "default", name: "Three photos" },
      { id: "one", name: "One photo" },
      { id: "uploading", name: "Uploading" },
      { id: "failed", name: "Failed upload" },
      { id: "posting", name: "Posting" },
      { id: "limit", name: "Limit reached" },
      { id: "stress", name: "Stress" },
    ],
  },
};
