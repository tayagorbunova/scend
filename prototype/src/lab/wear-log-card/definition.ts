import type { Exploration } from "../types.ts";

export const wearLogCard: Exploration = {
  id: "wear-log-card",
  title: "Card tabs",
  place: { kind: "replica", path: "/fragrance/8f50a1c4-684b-49ad-8aaa-066898fa3ff2" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "dashes",
        name: "Dashes",
        controls: {
          dash: { kind: "range", label: "Dash", min: 0.5, max: 3, step: 0.25, unit: "rem", default: 1 },
          activeDash: { kind: "range", label: "Current dash", min: 1, max: 5, step: 0.25, unit: "rem", default: 2 },
          gap: { kind: "range", label: "Tab gap", min: 0.5, max: 3, step: 0.25, unit: "rem", default: 1.5 },
        },
      },
      {
        id: "underline",
        name: "Underline",
        controls: {
          thickness: { kind: "range", label: "Line", min: 1, max: 4, step: 1, unit: "px", default: 2 },
          gap: { kind: "range", label: "Tab gap", min: 0.5, max: 3, step: 0.25, unit: "rem", default: 1.5 },
          size: { kind: "range", label: "Text size", min: 0.75, max: 1.25, step: 0.0625, unit: "rem", default: 0.875 },
        },
      },
      {
        id: "pills",
        name: "Pills",
        controls: {
          radius: { kind: "range", label: "Radius", min: 0, max: 24, step: 1, unit: "px", default: 24 },
          fill: { kind: "choice", label: "Selected", options: ["Dark", "Accent", "White"], default: "Dark" },
        },
      },
    ],
  },
};
