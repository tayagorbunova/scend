import type { Exploration } from "../types.ts";

export const cardActions: Exploration = {
  id: "card-actions",
  title: "Fragrance card header",
  place: { kind: "lab" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "ruled",
        name: "Ruled",
        controls: {
          threshold: { kind: "range", label: "Light from", min: 0.7, max: 0.98, step: 0.01, unit: "", default: 0.88 },
          band: { kind: "choice", label: "Band", options: ["White", "Paper"], default: "White" },
        },
      },
    ],
  },
};
