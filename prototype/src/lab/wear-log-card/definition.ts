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
          size: { kind: "range", label: "Text size", min: 0.75, max: 1.0625, step: 0.0625, unit: "rem", default: 0.9375 },
          dash: { kind: "range", label: "Dash", min: 0.5, max: 1.5, step: 0.125, unit: "rem", default: 1 },
          currentDash: { kind: "range", label: "Current wave", min: 1, max: 2, step: 0.125, unit: "rem", default: 1.375 },
          wave: { kind: "range", label: "Wave height", min: 0.5, max: 1, step: 0.05, unit: "×", default: 0.8 },
          weight: { kind: "range", label: "Wave weight", min: 1, max: 2, step: 0.25, unit: "px", default: 1.5 },
          gap: { kind: "range", label: "Tab gap", min: 0.25, max: 2, step: 0.25, unit: "rem", default: 0.75 },
          above: { kind: "range", label: "Space above", min: 0, max: 1.5, step: 0.125, unit: "rem", default: 0.5 },
          ticketStamp: { kind: "range", label: "Ticket stamp", min: 3, max: 6.5, step: 0.25, unit: "rem", default: 4.5 },
          ticketStub: { kind: "range", label: "Date stub", min: 3.5, max: 6.5, step: 0.25, unit: "rem", default: 5 },
        },
      },
    ],
  },
};
