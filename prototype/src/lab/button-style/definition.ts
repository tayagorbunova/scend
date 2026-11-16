import type { Controls, Exploration } from "../types.ts";

function hover(speed: number): Controls {
  return { hover: { kind: "range", label: "Hover speed", min: 0, max: 300, step: 10, unit: "ms", default: speed } };
}

export const buttonStyle: Exploration = {
  id: "button-style",
  title: "Button style",
  place: { kind: "lab" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "soft",
        name: "Soft",
        controls: {
          height: { kind: "range", label: "Height", min: 28, max: 44, step: 1, unit: "px", default: 36 },
          radius: { kind: "range", label: "Radius", min: 0, max: 20, step: 1, unit: "px", default: 10 },
          ...hover(120),
          press: { kind: "range", label: "Press scale", min: 0.9, max: 1, step: 0.01, unit: "", default: 0.97 },
        },
      },
      {
        id: "paper",
        name: "Paper",
        controls: {
          height: { kind: "range", label: "Height", min: 28, max: 44, step: 1, unit: "px", default: 36 },
          radius: { kind: "range", label: "Radius", min: 0, max: 20, step: 1, unit: "px", default: 6 },
          ...hover(120),
          sink: { kind: "range", label: "Press sink", min: 0, max: 3, step: 0.5, unit: "px", default: 1 },
        },
      },
      {
        id: "ink",
        name: "Ink",
        controls: {
          height: { kind: "range", label: "Height", min: 28, max: 44, step: 1, unit: "px", default: 34 },
          ...hover(100),
          squish: { kind: "range", label: "Squish", min: 0, max: 10, step: 1, unit: "%", default: 4 },
          release: { kind: "range", label: "Release", min: 100, max: 500, step: 20, unit: "ms", default: 280 },
        },
      },
    ],
  },
};
