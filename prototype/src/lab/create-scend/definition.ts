import type { Controls, Exploration } from "../types.ts";

export const switchControls: Controls = {
  width: { kind: "range", label: "Width", min: 24, max: 40, step: 1, unit: "px", default: 28 },
  speed: { kind: "range", label: "Speed", min: 0, max: 400, step: 10, unit: "ms", default: 160 },
  press: { kind: "range", label: "Press scale", min: 0.85, max: 1, step: 0.01, unit: "", default: 0.97 },
};

function height(value: number): Controls {
  return { height: { kind: "range", label: "Height", min: 30, max: 44, step: 1, unit: "px", default: value } };
}

const icon: Controls = {
  icon: { kind: "choice", label: "Search icon", options: ["On", "Off"], default: "On" },
};

export const createScend: Exploration = {
  id: "create-scend",
  title: "Create a Scend: search field",
  place: { kind: "lab" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "paper",
        name: "Paper",
        controls: {
          ...height(36),
          radius: { kind: "range", label: "Radius", min: 0, max: 12, step: 1, unit: "px", default: 4 },
          ...icon,
        },
      },
      {
        id: "line",
        name: "Line",
        controls: {
          ...height(36),
          line: { kind: "range", label: "Line width", min: 0.5, max: 2, step: 0.5, unit: "px", default: 1 },
          focusLine: { kind: "range", label: "Focus line", min: 1, max: 4, step: 0.5, unit: "px", default: 1.5 },
          ...icon,
        },
      },
      {
        id: "outline",
        name: "Outline",
        controls: {
          ...height(36),
          radius: { kind: "range", label: "Radius", min: 0, max: 12, step: 1, unit: "px", default: 4 },
          line: { kind: "range", label: "Outline width", min: 0.5, max: 2, step: 0.5, unit: "px", default: 1 },
          ...icon,
        },
      },
    ],
  },
};
