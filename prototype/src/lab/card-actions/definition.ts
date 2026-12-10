import type { Control, Exploration } from "../types.ts";

const threshold: Control = { kind: "range", label: "Light from", min: 0.7, max: 0.98, step: 0.01, unit: "", default: 0.88 };

export const cardActions: Exploration = {
  id: "card-actions",
  title: "Fragrance card header",
  place: { kind: "lab" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "blush-floor",
        name: "Blush floor",
        controls: {
          base: { kind: "choice", label: "Mixed into", options: ["Blush 200", "Blush 100", "Blush 300"], default: "Blush 200" },
          mix: { kind: "range", label: "Stamp colour", min: 10, max: 60, step: 5, unit: "%", default: 30 },
        },
      },
      {
        id: "stamp-ink",
        name: "Stamp ink",
        controls: {
          threshold,
          inkMix: { kind: "range", label: "Ink colour", min: 10, max: 50, step: 5, unit: "%", default: 25 },
        },
      },
      {
        id: "ruled",
        name: "Ruled",
        controls: {
          threshold,
          band: { kind: "choice", label: "Band", options: ["White", "Paper"], default: "White" },
        },
      },
    ],
  },
};
