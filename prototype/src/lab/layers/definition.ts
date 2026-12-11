import type { Exploration } from "../types.ts";

const COCO_MADEMOISELLE = "8f50a1c4-684b-49ad-8aaa-066898fa3ff2";

export const layers: Exploration = {
  id: "layers",
  title: "Stamp layers",
  place: { kind: "replica", path: `/collection?panel=editor/${COCO_MADEMOISELLE}` },
  stage: {
    kind: "states",
    controls: {
      rowHeight: { kind: "range", label: "Row height", min: 28, max: 40, step: 1, unit: "px", default: 32 },
      thumbnail: { kind: "range", label: "Thumbnail", min: 14, max: 28, step: 1, unit: "px", default: 20 },
      tint: { kind: "range", label: "Selected tint", min: 0, max: 100, step: 5, unit: "%", default: 70 },
      text: { kind: "choice", label: "Selected text", options: ["Dark", "Pink", "Unchanged"], default: "Dark" },
      textSize: { kind: "range", label: "T size", min: 8, max: 15, step: 0.5, unit: "/20", default: 13 },
      textWeight: { kind: "range", label: "T weight", min: 1, max: 2.5, step: 0.1, unit: "/20", default: 1.8 },
      grip: { kind: "choice", label: "Grip", options: ["On hover", "Always", "None"], default: "On hover" },
    },
    states: [
      { id: "default", name: "Default" },
      { id: "nothing-selected", name: "Nothing selected" },
      { id: "one-layer", name: "One layer" },
      { id: "many-layers", name: "Many layers" },
      { id: "empty", name: "Empty" },
      { id: "image-failed", name: "Image failed" },
      { id: "stress", name: "Stress" },
    ],
  },
};
