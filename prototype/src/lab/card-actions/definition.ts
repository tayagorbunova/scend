import type { Exploration } from "../types.ts";

export const cardActions: Exploration = {
  id: "card-actions",
  title: "Fragrance card actions",
  place: { kind: "lab" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "keys",
        name: "Paper keys",
        controls: {
          labels: { kind: "choice", label: "Labels", options: ["Icon + word", "Words", "Icons"], default: "Icons" },
          height: { kind: "range", label: "Height", min: 24, max: 36, step: 1, unit: "px", default: 30 },
          paper: { kind: "range", label: "Paper", min: 20, max: 100, step: 5, unit: "%", default: 55 },
          radius: { kind: "range", label: "Corners", min: 0, max: 18, step: 1, unit: "px", default: 4 },
          layout: { kind: "choice", label: "Layout", options: ["Split", "Row"], default: "Split" },
          tabHover: { kind: "range", label: "Tab hover paper", min: 55, max: 100, step: 5, unit: "%", default: 90 },
        },
      },
    ],
  },
};
