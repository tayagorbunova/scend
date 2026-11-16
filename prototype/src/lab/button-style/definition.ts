import type { Exploration } from "../types.ts";

export const buttonStyle: Exploration = {
  id: "button-style",
  title: "Button style",
  place: { kind: "lab" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "ink",
        name: "Ink",
        controls: {
          height: { kind: "range", label: "Height", min: 28, max: 44, step: 1, unit: "px", default: 34 },
          hover: { kind: "range", label: "Hover speed", min: 0, max: 300, step: 10, unit: "ms", default: 100 },
          squish: { kind: "range", label: "Squish", min: 0, max: 10, step: 1, unit: "%", default: 4 },
          release: { kind: "range", label: "Release", min: 100, max: 500, step: 20, unit: "ms", default: 280 },
        },
      },
      {
        id: "label",
        name: "Label",
        controls: {
          height: { kind: "range", label: "Height", min: 28, max: 44, step: 1, unit: "px", default: 32 },
          text: { kind: "range", label: "Text size", min: 10, max: 14, step: 0.5, unit: "px", default: 12 },
          tracking: { kind: "range", label: "Letter spacing", min: 0, max: 0.2, step: 0.01, unit: "em", default: 0.08 },
          hover: { kind: "range", label: "Hover speed", min: 0, max: 300, step: 10, unit: "ms", default: 100 },
          squish: { kind: "range", label: "Squish", min: 0, max: 10, step: 1, unit: "%", default: 4 },
        },
      },
      {
        id: "ticket",
        name: "Ticket",
        controls: {
          height: { kind: "range", label: "Height", min: 28, max: 44, step: 1, unit: "px", default: 34 },
          radius: { kind: "range", label: "Radius", min: 0, max: 12, step: 1, unit: "px", default: 4 },
          text: { kind: "range", label: "Text size", min: 12, max: 16, step: 0.5, unit: "px", default: 13 },
          sink: { kind: "range", label: "Press sink", min: 0, max: 3, step: 0.5, unit: "px", default: 1 },
          hover: { kind: "range", label: "Hover speed", min: 0, max: 300, step: 10, unit: "ms", default: 100 },
        },
      },
    ],
  },
};
