import type { Control, Exploration } from "../types.ts";

const COCO_MADEMOISELLE = "8f50a1c4-684b-49ad-8aaa-066898fa3ff2";

function dragControl(style: "Slide" | "Line"): Control {
  return { kind: "choice", label: "Drag", options: ["Slide", "Line"], default: style };
}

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
          selection: { kind: "choice", label: "Selection", options: ["Pink + tint", "Pink only"], default: "Pink + tint" },
          grip: { kind: "choice", label: "Grip", options: ["On hover", "Always", "None"], default: "On hover" },
          drag: dragControl("Slide"),
        },
      },
      {
        id: "paper",
        name: "Paper",
        controls: {
          cardHeight: { kind: "range", label: "Card height", min: 36, max: 56, step: 1, unit: "px", default: 44 },
          gap: { kind: "range", label: "Gap", min: 0, max: 12, step: 1, unit: "px", default: 6 },
          thumbnail: { kind: "range", label: "Thumbnail", min: 20, max: 40, step: 1, unit: "px", default: 32 },
          lift: { kind: "range", label: "Lift", min: 1, max: 1.08, step: 0.01, unit: "×", default: 1.03 },
          drag: dragControl("Slide"),
        },
      },
      {
        id: "stamp-type",
        name: "Stamp type",
        controls: {
          textSize: { kind: "range", label: "Text size", min: 14, max: 22, step: 1, unit: "px", default: 17 },
          marker: { kind: "choice", label: "Selected", options: ["Bar", "Dot", "Pink text"], default: "Bar" },
          numbers: { kind: "choice", label: "Numbers", options: ["Shown", "Hidden"], default: "Shown" },
          drag: dragControl("Line"),
        },
      },
    ],
  },
};
