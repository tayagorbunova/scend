import type { Exploration } from "../types.ts";

export const wearLogCard: Exploration = {
  id: "wear-log-card",
  title: "Card tabs",
  place: { kind: "replica", path: "/fragrance/8f50a1c4-684b-49ad-8aaa-066898fa3ff2" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "index",
        name: "Index",
        controls: {
          height: { kind: "range", label: "Tab height", min: 1.75, max: 3, step: 0.125, unit: "rem", default: 2.25 },
          pad: { kind: "range", label: "Side room", min: 0.75, max: 2, step: 0.125, unit: "rem", default: 1.25 },
          drop: { kind: "range", label: "Back tab drop", min: 0, max: 0.75, step: 0.0625, unit: "rem", default: 0.25 },
          radius: { kind: "range", label: "Corner", min: 4, max: 16, step: 1, unit: "px", default: 10 },
          foot: { kind: "range", label: "Foot curve", min: 0, max: 14, step: 1, unit: "px", default: 8 },
          others: { kind: "choice", label: "Other tabs", options: ["Paper", "Band"], default: "Paper" },
          font: { kind: "choice", label: "Font", options: ["Mono", "Sans"], default: "Mono" },
        },
      },
    ],
  },
};
