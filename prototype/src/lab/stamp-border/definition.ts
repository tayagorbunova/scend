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
          corner: { kind: "range", label: "Window corner", min: 0, max: 24, step: 1, unit: "px", default: 0 },
        },
      },
      {
        id: "framed",
        name: "Framed",
        controls: {
          corner: { kind: "range", label: "Window corner", min: 0, max: 24, step: 1, unit: "px", default: 0 },
          gap: { kind: "range", label: "Line gap", min: 0, max: 16, step: 1, unit: "px", default: 4 },
          line: { kind: "range", label: "Line width", min: 0.5, max: 4, step: 0.5, unit: "px", default: 1.5 },
          lineColour: { kind: "colour", label: "Line colour", default: "#3a2e28" },
        },
      },
      {
        id: "inked",
        name: "Inked line",
        controls: {
          inset: { kind: "range", label: "Inset", min: 0, max: 40, step: 1, unit: "px", default: 8 },
          corner: { kind: "range", label: "Corner", min: 0, max: 24, step: 1, unit: "px", default: 4 },
        },
      },
    ],
  },
};
