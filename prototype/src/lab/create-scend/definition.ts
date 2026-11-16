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

const width: Controls = {
  width: { kind: "range", label: "Stamp width", min: 9, max: 14, step: 0.5, unit: "rem", default: 11 },
};

const dropScale: Controls = {
  drop: { kind: "range", label: "Drop scale", min: 1, max: 1.06, step: 0.01, unit: "", default: 1.02 },
};

const preview: Controls = {
  preview: { kind: "choice", label: "Show", options: ["Live", "Dragging a file"], default: "Live" },
};

function iconSize(value: number): Controls {
  return { icon: { kind: "range", label: "Icon size", min: 16, max: 40, step: 2, unit: "px", default: value } };
}

export const createScend: Exploration = {
  id: "create-scend",
  title: "Create a Scend: photo drop zone",
  place: { kind: "lab" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "paper",
        name: "Paper",
        controls: { ...width, ...iconSize(24), ...dropScale, ...preview },
      },
      {
        id: "outline",
        name: "Outline",
        controls: {
          ...width,
          line: { kind: "range", label: "Edge width", min: 0.5, max: 3, step: 0.5, unit: "px", default: 1.5 },
          ...iconSize(24),
          ...dropScale,
          ...preview,
        },
      },
      {
        id: "tilted",
        name: "Tilted",
        controls: {
          ...width,
          tilt: { kind: "range", label: "Tilt", min: 0, max: 6, step: 0.5, unit: "deg", default: 2 },
          ...iconSize(24),
          ...dropScale,
          ...preview,
        },
      },
    ],
  },
};
