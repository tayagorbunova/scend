import type { Exploration } from "../types.ts";

export const stampEffects: Exploration = {
  id: "stamp-effects",
  title: "Stamp effects",
  place: { kind: "replica", path: "/collection?panel=editor/8f50a1c4-684b-49ad-8aaa-066898fa3ff2" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "paper",
        name: "Paper",
        controls: {
          tone: { kind: "range", label: "Tone", min: 0, max: 100, step: 1, unit: "%", default: 40 },
          blotch: { kind: "range", label: "Blotch size", min: 10, max: 160, step: 5, unit: "px", default: 50 },
          fibres: { kind: "range", label: "Fibres", min: 0, max: 100, step: 1, unit: "%", default: 50 },
          specks: { kind: "range", label: "Specks", min: 0, max: 100, step: 1, unit: "%", default: 40 },
        },
      },
      {
        id: "matte",
        name: "Matte",
        controls: {
          lift: { kind: "range", label: "Lift blacks", min: 0, max: 40, step: 1, unit: "%", default: 12 },
          shadow: { kind: "colour", label: "Black ink", default: "#3a2c34" },
          whites: { kind: "range", label: "Tint whites", min: 0, max: 100, step: 1, unit: "%", default: 50 },
          paper: { kind: "colour", label: "Paper", default: "#f4ecdf" },
          fade: { kind: "range", label: "Fade colour", min: 0, max: 60, step: 1, unit: "%", default: 15 },
        },
      },
      {
        id: "glow",
        name: "Glow",
        controls: {
          threshold: { kind: "range", label: "Glows above", min: 40, max: 95, step: 1, unit: "%", default: 65 },
          radius: { kind: "range", label: "Spread", min: 2, max: 40, step: 1, unit: "px", default: 14 },
          strength: { kind: "range", label: "Strength", min: 0, max: 100, step: 1, unit: "%", default: 80 },
          colour: { kind: "colour", label: "Colour", default: "#ffd2b0" },
        },
      },
      {
        id: "fringe",
        name: "Fringe",
        controls: {
          amount: { kind: "range", label: "Split at corners", min: 0, max: 8, step: 0.5, unit: "px", default: 3 },
          direction: { kind: "choice", label: "Direction", options: ["Radial", "Sideways"], default: "Radial" },
        },
      },
    ],
  },
};
