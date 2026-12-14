import type { Control, Exploration } from "../types.ts";

const snapTo: Control = {
  kind: "choice",
  label: "Snap to",
  options: ["Centre and items", "Centre only"],
  default: "Centre and items",
};

function px(label: string, min: number, max: number, value: number): Control {
  return { kind: "range", label, min, max, step: 1, unit: "px", default: value };
}

export const editorGrid: Exploration = {
  id: "editor-grid",
  title: "Editor grid",
  place: { kind: "replica", path: "/collection?panel=editor/8f50a1c4-684b-49ad-8aaa-066898fa3ff2" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "light-touch",
        name: "Light touch",
        controls: { snapTo, radius: px("Snap distance", 1, 12, 4) },
      },
      {
        id: "magnet",
        name: "Magnet",
        controls: { snapTo, reach: px("Reach", 4, 24, 12), hold: px("Hold", 0, 6, 2) },
      },
      {
        id: "detent",
        name: "Detent",
        controls: { snapTo, catch: px("Catch", 1, 10, 4), release: px("Release", 4, 24, 10) },
      },
    ],
  },
};
