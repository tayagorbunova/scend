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
        controls: {},
      },
      {
        id: "dividers",
        name: "Dividers",
        controls: {
          out: { kind: "range", label: "Sticks out", min: 1.5, max: 3, step: 0.125, unit: "rem", default: 2 },
          top: { kind: "range", label: "From the band", min: 0, max: 6, step: 0.25, unit: "rem", default: 1 },
          current: { kind: "choice", label: "Current tab", options: ["Card", "Band"], default: "Card" },
          font: { kind: "choice", label: "Font", options: ["Mono", "Sans"], default: "Mono" },
        },
      },
      {
        id: "spine",
        name: "Spine",
        controls: {
          width: { kind: "range", label: "Width", min: 1.75, max: 3, step: 0.125, unit: "rem", default: 2.25 },
          current: { kind: "choice", label: "Current tab", options: ["Band", "Black"], default: "Band" },
          font: { kind: "choice", label: "Font", options: ["Mono", "Sans"], default: "Mono" },
        },
      },
      {
        id: "index",
        name: "Index",
        controls: {
          height: { kind: "range", label: "Tab height", min: 1.5, max: 2.75, step: 0.125, unit: "rem", default: 2 },
          others: { kind: "choice", label: "Other tabs", options: ["Paper", "Band"], default: "Paper" },
          font: { kind: "choice", label: "Font", options: ["Mono", "Sans"], default: "Mono" },
        },
      },
    ],
  },
};
