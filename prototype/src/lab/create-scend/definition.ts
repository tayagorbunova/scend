import type { Controls, Exploration } from "../types.ts";

export const switchControls: Controls = {
  width: { kind: "range", label: "Width", min: 24, max: 40, step: 1, unit: "px", default: 28 },
  speed: { kind: "range", label: "Speed", min: 0, max: 400, step: 10, unit: "ms", default: 160 },
  press: { kind: "range", label: "Press scale", min: 0.85, max: 1, step: 0.01, unit: "", default: 0.97 },
};

export const searchControls: Controls = {
  height: { kind: "range", label: "Height", min: 30, max: 44, step: 1, unit: "px", default: 36 },
  line: { kind: "range", label: "Line width", min: 0.5, max: 2, step: 0.5, unit: "px", default: 1 },
  focusLine: { kind: "range", label: "Focus line", min: 1, max: 4, step: 0.5, unit: "px", default: 1.5 },
};

export const dropZoneControls: Controls = {
  width: { kind: "range", label: "Stamp width", min: 9, max: 14, step: 0.5, unit: "rem", default: 11 },
  line: { kind: "range", label: "Edge width", min: 0.5, max: 3, step: 0.5, unit: "px", default: 1.5 },
  icon: { kind: "range", label: "Icon size", min: 16, max: 40, step: 2, unit: "px", default: 24 },
  drop: { kind: "range", label: "Drop scale", min: 1, max: 1.06, step: 0.01, unit: "", default: 1.02 },
};

const radius: Controls = {
  radius: { kind: "range", label: "Corner radius", min: 0, max: 8, step: 1, unit: "px", default: 0 },
};

export const createScend: Exploration = {
  id: "create-scend",
  title: "Create a Scend: suggestions list",
  place: { kind: "lab" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "gliding",
        name: "Gliding",
        controls: {
          ...radius,
          glide: { kind: "range", label: "Glide speed", min: 0, max: 300, step: 10, unit: "ms", default: 140 },
          row: { kind: "range", label: "Row padding", min: 4, max: 14, step: 1, unit: "px", default: 8 },
        },
      },
      {
        id: "ruled",
        name: "Ruled",
        controls: {
          ...radius,
          row: { kind: "range", label: "Row padding", min: 4, max: 14, step: 1, unit: "px", default: 10 },
        },
      },
      {
        id: "mono",
        name: "Mono",
        controls: {
          ...radius,
          caption: { kind: "range", label: "Caption size", min: 9, max: 12, step: 0.5, unit: "px", default: 10.5 },
          tracking: { kind: "range", label: "Caption spacing", min: 0, max: 0.12, step: 0.01, unit: "em", default: 0.06 },
          row: { kind: "range", label: "Row padding", min: 4, max: 14, step: 1, unit: "px", default: 8 },
        },
      },
    ],
  },
};
