import type { Exploration } from "../types.ts";

export const stampBorder: Exploration = {
  id: "stamp-border",
  title: "Stamp border",
  place: { kind: "replica", path: "/editor/8f50a1c4-684b-49ad-8aaa-066898fa3ff2" },
  stage: {
    kind: "states",
    controls: {
      corner: { kind: "range", label: "Window corner", min: 0, max: 24, step: 1, unit: "px", default: 4 },
      lineWidth: { kind: "range", label: "Line width", min: 1, max: 8, step: 0.5, unit: "px", default: 3 },
    },
    states: [
      { id: "none", name: "None" },
      { id: "frame", name: "Frame" },
      { id: "caption", name: "Caption" },
      { id: "line", name: "Line" },
      { id: "thinnest", name: "Thinnest" },
      { id: "thickest", name: "Thickest" },
      { id: "custom-colour", name: "Custom colour" },
      { id: "colour-page", name: "Colour page" },
      { id: "stress", name: "Stress" },
    ],
  },
};
