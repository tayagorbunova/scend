import type { Exploration } from "../types.ts";

export const buttonStyle: Exploration = {
  id: "button-style",
  title: "Button style",
  place: { kind: "lab" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "paper",
        name: "Paper key",
        controls: {
          height: { kind: "range", label: "Height", min: 28, max: 44, step: 1, unit: "px", default: 34 },
          radius: { kind: "range", label: "Radius", min: 0, max: 12, step: 1, unit: "px", default: 4 },
          text: { kind: "range", label: "Text size", min: 12, max: 16, step: 0.5, unit: "px", default: 13 },
          sink: { kind: "range", label: "Press sink", min: 0, max: 3, step: 0.5, unit: "px", default: 0.5 },
          hover: { kind: "range", label: "Hover speed", min: 0, max: 300, step: 10, unit: "ms", default: 100 },
        },
      },
      {
        id: "underline",
        name: "Underline",
        controls: {
          height: { kind: "range", label: "Height", min: 28, max: 44, step: 1, unit: "px", default: 34 },
          radius: { kind: "range", label: "Radius", min: 0, max: 12, step: 1, unit: "px", default: 4 },
          text: { kind: "range", label: "Text size", min: 12, max: 16, step: 0.5, unit: "px", default: 13 },
          sink: { kind: "range", label: "Press sink", min: 0, max: 3, step: 0.5, unit: "px", default: 0.5 },
          hover: { kind: "range", label: "Hover speed", min: 0, max: 300, step: 10, unit: "ms", default: 100 },
        },
      },
    ],
  },
};
