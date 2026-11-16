import type { Exploration } from "../types.ts";

export const buttonStyle: Exploration = {
  id: "button-style",
  title: "Button style",
  place: { kind: "lab" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "ticket",
        name: "Ticket",
        controls: {
          height: { kind: "range", label: "Height", min: 28, max: 44, step: 1, unit: "px", default: 34 },
          radius: { kind: "range", label: "Radius", min: 0, max: 12, step: 1, unit: "px", default: 4 },
          text: { kind: "range", label: "Text size", min: 12, max: 16, step: 0.5, unit: "px", default: 15 },
          weight: { kind: "range", label: "Weight", min: 400, max: 500, step: 10, unit: "", default: 400 },
          sink: { kind: "range", label: "Press sink", min: 0, max: 3, step: 0.5, unit: "px", default: 0.5 },
          hover: { kind: "range", label: "Hover speed", min: 0, max: 300, step: 10, unit: "ms", default: 100 },
          crossSize: { kind: "range", label: "Cross size", min: 12, max: 28, step: 1, unit: "px", default: 16 },
          crossStroke: { kind: "range", label: "Cross line", min: 1, max: 3, step: 0.25, unit: "px", default: 2 },
        },
      },
    ],
  },
};
