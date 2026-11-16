import type { Control, Exploration } from "../types.ts";

function speed(value: number): Control {
  return { kind: "range", label: "Speed", min: 0, max: 400, step: 10, unit: "ms", default: value };
}

function labelFont(value: "Sans" | "Mono"): Control {
  return { kind: "choice", label: "Label font", options: ["Sans", "Mono"], default: value };
}

export const createScend: Exploration = {
  id: "create-scend",
  title: "Create a Scend: checkbox",
  place: { kind: "lab" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "drawn",
        name: "Drawn",
        controls: {
          size: { kind: "range", label: "Box size", min: 12, max: 20, step: 1, unit: "px", default: 16 },
          radius: { kind: "range", label: "Radius", min: 0, max: 8, step: 1, unit: "px", default: 4 },
          speed: speed(180),
          labelFont: labelFont("Sans"),
        },
      },
      {
        id: "switch",
        name: "Switch",
        controls: {
          width: { kind: "range", label: "Width", min: 24, max: 40, step: 1, unit: "px", default: 28 },
          radius: { kind: "range", label: "Radius", min: 0, max: 12, step: 1, unit: "px", default: 4 },
          speed: speed(160),
          labelFont: labelFont("Sans"),
        },
      },
      {
        id: "chip",
        name: "Chip",
        controls: {
          height: { kind: "range", label: "Height", min: 24, max: 36, step: 1, unit: "px", default: 30 },
          radius: { kind: "range", label: "Radius", min: 0, max: 12, step: 1, unit: "px", default: 4 },
          speed: speed(180),
          labelFont: labelFont("Mono"),
        },
      },
    ],
  },
};
