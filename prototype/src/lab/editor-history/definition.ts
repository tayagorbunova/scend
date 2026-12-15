import type { Control, Controls, Exploration } from "../types.ts";

function shared(extra: Controls): Controls {
  return {
    grouping: { kind: "range", label: "Group repeats within", min: 0, max: 2000, step: 100, unit: "ms", default: 800 },
    tooltip: { kind: "choice", label: "Tooltip", options: ["Names the step", "Just Undo"], default: "Names the step" },
    ...extra,
  };
}

function choice(label: string, options: readonly [string, ...string[]], value: string): Control {
  return { kind: "choice", label, options, default: value };
}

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
        controls: shared({ position: choice("Position", ["Above color", "Below grid"], "Above color") }),
      },
      {
        id: "header",
        name: "Header",
        controls: shared({
          style: choice("Style", ["Ghost", "Like Close"], "Ghost"),
          gap: { kind: "range", label: "Gap to Close", min: 0, max: 40, step: 2, unit: "px", default: 16 },
        }),
      },
      {
        id: "toolbar",
        name: "Toolbar",
        controls: shared({
          side: choice("Side", ["Start", "End"], "Start"),
          divider: choice("Divider", ["Line", "Space", "None"], "Line"),
        }),
      },
    ],
  },
};
