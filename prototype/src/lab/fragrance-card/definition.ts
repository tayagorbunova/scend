import type { Exploration } from "../types.ts";

export const fragranceCard: Exploration = {
  id: "fragrance-card",
  title: "Fragrance card",
  place: { kind: "replica", path: "/fragrance/8f50a1c4-684b-49ad-8aaa-066898fa3ff2" },
  stage: {
    kind: "states",
    controls: {
      bandHeight: { kind: "range", label: "Band height", min: 4, max: 12, step: 0.25, unit: "rem", default: 6.5 },
      tint: { kind: "range", label: "Band colour", min: 10, max: 100, step: 5, unit: "%", default: 30 },
      stampWidth: { kind: "range", label: "Stamp width", min: 4, max: 9, step: 0.25, unit: "rem", default: 7.25 },
      stampTilt: { kind: "range", label: "Stamp tilt", min: -6, max: 6, step: 0.5, unit: "deg", default: 4 },
    },
    states: [
      { id: "default", name: "Default" },
      { id: "no-concentration", name: "No concentration" },
      { id: "picture-failed", name: "Picture failed" },
      { id: "not-found", name: "Not found" },
      { id: "error", name: "Error" },
      { id: "stress", name: "Stress" },
    ],
  },
};
