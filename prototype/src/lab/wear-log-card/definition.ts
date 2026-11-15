import type { Exploration } from "../types.ts";

export const wearLogCard: Exploration = {
  id: "wear-log-card",
  title: "Card tabs",
  place: { kind: "replica", path: "/fragrance/8f50a1c4-684b-49ad-8aaa-066898fa3ff2" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "echo",
        name: "Echo",
        controls: {
          dash: { kind: "range", label: "Dash", min: 0.75, max: 2, step: 0.125, unit: "rem", default: 1.25 },
          currentDash: { kind: "range", label: "Current wave", min: 1.25, max: 3, step: 0.125, unit: "rem", default: 1.75 },
          gap: { kind: "range", label: "Tab gap", min: 0.5, max: 3, step: 0.25, unit: "rem", default: 1.5 },
        },
      },
      {
        id: "squiggle",
        name: "Squiggle",
        controls: {
          rest: { kind: "range", label: "Resting line", min: 0, max: 1, step: 0.05, unit: "", default: 0.3 },
          weight: { kind: "range", label: "Wave weight", min: 1, max: 3, step: 0.25, unit: "px", default: 1.75 },
          gap: { kind: "range", label: "Tab gap", min: 0.5, max: 3, step: 0.25, unit: "rem", default: 1.5 },
        },
      },
      {
        id: "margin",
        name: "Margin",
        controls: {
          column: { kind: "range", label: "Column", min: 7, max: 12, step: 0.5, unit: "rem", default: 9 },
          gap: { kind: "range", label: "Column gap", min: 0, max: 4, step: 0.25, unit: "rem", default: 1 },
        },
      },
    ],
  },
};
