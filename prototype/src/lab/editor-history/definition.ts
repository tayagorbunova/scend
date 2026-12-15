import type { Controls, Exploration } from "../types.ts";

const controls: Controls = {
  grouping: { kind: "range", label: "Group repeats within", min: 0, max: 2000, step: 100, unit: "ms", default: 800 },
  tooltip: { kind: "choice", label: "Tooltip", options: ["Names the step", "Just Undo"], default: "Names the step" },
  position: { kind: "choice", label: "Position", options: ["Above color", "Below grid"], default: "Above color" },
};

export const editorHistory: Exploration = {
  id: "editor-history",
  title: "Editor undo and redo",
  place: { kind: "replica", path: "/collection?panel=editor/8f50a1c4-684b-49ad-8aaa-066898fa3ff2" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "rail",
        name: "Rail",
        controls,
      },
    ],
  },
};
