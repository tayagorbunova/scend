import type { Exploration } from "../types.ts";

export const cardActions: Exploration = {
  id: "card-actions",
  title: "Fragrance card header",
  place: { kind: "lab" },
  stage: {
    kind: "states",
    controls: {
      threshold: { kind: "range", label: "Light from", min: 0.7, max: 0.98, step: 0.01, unit: "", default: 0.8 },
      tabRise: { kind: "range", label: "Tab rise", min: 1, max: 8, step: 1, unit: "px", default: 3 },
    },
    states: [
      { id: "default", name: "Default" },
      { id: "hover", name: "Hover" },
      { id: "pressed", name: "Pressed" },
      { id: "focus", name: "Focus" },
      { id: "log", name: "Log tab" },
      { id: "confirm", name: "Confirm delete" },
      { id: "deleting", name: "Deleting" },
      { id: "error", name: "Delete failed" },
      { id: "stress", name: "Stress" },
      { id: "today", name: "Compare with today" },
    ],
  },
};
