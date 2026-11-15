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
        id: "caps",
        name: "Caps",
        controls: {
          size: { kind: "range", label: "Text size", min: 0.625, max: 0.875, step: 0.0625, unit: "rem", default: 0.75 },
          tracking: { kind: "range", label: "Letter spacing", min: 0.04, max: 0.24, step: 0.02, unit: "em", default: 0.12 },
          dash: { kind: "range", label: "Dash", min: 0.5, max: 1.5, step: 0.125, unit: "rem", default: 0.75 },
          currentDash: { kind: "range", label: "Current wave", min: 0.75, max: 2, step: 0.125, unit: "rem", default: 1.25 },
        },
      },
      {
        id: "ink",
        name: "Ink",
        controls: {
          depth: { kind: "range", label: "Ink depth", min: 0, max: 60, step: 5, unit: "%", default: 20 },
          weight: { kind: "range", label: "Wave weight", min: 1.5, max: 3, step: 0.25, unit: "px", default: 2 },
          tint: { kind: "choice", label: "Label", options: ["Black", "Ink"], default: "Black" },
        },
      },
      {
        id: "perforation",
        name: "Perforation",
        controls: {
          spacing: { kind: "range", label: "Dot spacing", min: 3, max: 6, step: 0.5, unit: "px", default: 4 },
          dot: { kind: "range", label: "Dot size", min: 1, max: 2.5, step: 0.25, unit: "px", default: 1.5 },
        },
      },
    ],
  },
};
