import type { Exploration } from "../types.ts";

export const editorHistory: Exploration = {
  id: "editor-history",
  title: "Editor undo and redo",
  place: { kind: "replica", path: "/collection?panel=editor/8f50a1c4-684b-49ad-8aaa-066898fa3ff2" },
  stage: {
    kind: "states",
    controls: {
      grouping: { kind: "range", label: "Group repeats within", min: 0, max: 2000, step: 100, unit: "ms", default: 800 },
      tooltip: { kind: "choice", label: "Tooltip", options: ["Names the step", "Just Undo"], default: "Names the step" },
      position: { kind: "choice", label: "Position", options: ["Above color", "Below grid"], default: "Above color" },
    },
    states: [
      { id: "fresh", name: "Nothing to undo" },
      { id: "can-undo", name: "Can undo" },
      { id: "both", name: "Undo and redo" },
      { id: "only-redo", name: "Only redo" },
      { id: "tooltip", name: "Tooltip" },
      { id: "limit", name: "100 steps" },
      { id: "saving", name: "Saving" },
      { id: "stress", name: "Stress" },
    ],
  },
};
