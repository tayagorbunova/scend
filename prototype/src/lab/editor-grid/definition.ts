import type { Exploration } from "../types.ts";

export const editorGrid: Exploration = {
  id: "editor-grid",
  title: "Editor grid",
  place: { kind: "replica", path: "/collection?panel=editor/8f50a1c4-684b-49ad-8aaa-066898fa3ff2" },
  stage: {
    kind: "states",
    controls: {
      snapTo: {
        kind: "choice",
        label: "Snap to",
        options: ["Centre and items", "Centre only"],
        default: "Centre and items",
      },
      radius: { kind: "range", label: "Snap distance", min: 1, max: 12, step: 1, unit: "px", default: 4 },
    },
    states: [
      { id: "grid-off", name: "Grid off" },
      { id: "grid-on", name: "Grid on" },
      { id: "light-background", name: "Light background" },
      { id: "centred", name: "Centred" },
      { id: "lined-up", name: "Lined up" },
      { id: "caption-frame", name: "Caption frame" },
      { id: "grid-off-lined-up", name: "Grid off, lined up" },
      { id: "stress", name: "Stress" },
    ],
  },
};
