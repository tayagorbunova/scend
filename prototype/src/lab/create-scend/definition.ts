import type { Control, Exploration } from "../types.ts";

function speed(value: number): Control {
  return { kind: "range", label: "Speed", min: 0, max: 400, step: 10, unit: "ms", default: value };
}

function labelFont(value: "Sans" | "Mono"): Control {
  return { kind: "choice", label: "Label font", options: ["Sans", "Mono"], default: value };
}

export const createScend: Exploration = {
  id: "create-scend",
  title: "Create a Scend: switch",
  place: { kind: "lab" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "switch",
        name: "Switch",
        controls: {
          width: { kind: "range", label: "Width", min: 24, max: 40, step: 1, unit: "px", default: 28 },
          speed: speed(160),
          press: { kind: "range", label: "Press scale", min: 0.85, max: 1, step: 0.01, unit: "", default: 0.97 },
          labelFont: labelFont("Sans"),
        },
      },
    ],
  },
};
