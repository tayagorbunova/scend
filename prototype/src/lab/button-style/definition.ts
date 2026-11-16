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
    ],
  },
};
