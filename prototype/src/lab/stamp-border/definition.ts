import type { Exploration } from "../types.ts";

export const stampBorder: Exploration = {
  id: "stamp-border",
  title: "Stamp border",
  place: { kind: "replica", path: "/editor/8f50a1c4-684b-49ad-8aaa-066898fa3ff2" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "paper",
        name: "Paper",
        controls: {
          corner: { kind: "range", label: "Window corner", min: 0, max: 24, step: 1, unit: "px", default: 8 },
          bottom: { kind: "range", label: "Caption bottom", min: 1.5, max: 12, step: 0.25, unit: "×", default: 7.5 },
        },
      },
    ],
  },
};
