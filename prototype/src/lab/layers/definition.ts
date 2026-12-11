import type { Exploration } from "../types.ts";

const COCO_MADEMOISELLE = "8f50a1c4-684b-49ad-8aaa-066898fa3ff2";

export const layers: Exploration = {
  id: "layers",
  title: "Stamp layers",
  place: { kind: "replica", path: `/collection?panel=editor/${COCO_MADEMOISELLE}` },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "quiet",
        name: "Quiet",
        controls: {
          rowHeight: { kind: "range", label: "Row height", min: 28, max: 40, step: 1, unit: "px", default: 32 },
          thumbnail: { kind: "range", label: "Thumbnail", min: 14, max: 28, step: 1, unit: "px", default: 20 },
          tint: { kind: "range", label: "Selected tint", min: 0, max: 100, step: 5, unit: "%", default: 70 },
          text: { kind: "choice", label: "Selected text", options: ["Dark", "Pink", "Unchanged"], default: "Dark" },
          side: { kind: "range", label: "Side padding", min: 4, max: 20, step: 1, unit: "px", default: 12 },
          grip: { kind: "choice", label: "Grip", options: ["On hover", "Always", "None"], default: "On hover" },
        },
      },
    ],
  },
};
