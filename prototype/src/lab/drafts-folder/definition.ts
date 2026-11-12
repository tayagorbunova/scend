import type { Exploration } from "../types.ts";

// The finished drafts envelope: Sealed glassine with the Fold flap and Scatter won; each state is fed by scenarios.ts.
export const draftsFolder: Exploration = {
  id: "drafts-folder",
  title: "Drafts glassine",
  place: { kind: "replica", path: "/collection" },
  stage: {
    kind: "states",
    controls: {
      whiteness: { kind: "range", label: "Whiteness", min: 0.1, max: 0.6, step: 0.05, unit: "", default: 0.3 },
      blur: { kind: "range", label: "Blur", min: 0, max: 3, step: 0.25, unit: "px", default: 1 },
      width: { kind: "range", label: "Width", min: 6, max: 16, step: 0.5, unit: "rem", default: 9 },
      openTime: { kind: "range", label: "Open time", min: 120, max: 900, step: 20, unit: "ms", default: 400 },
    },
    states: [
      { id: "default", name: "Default" },
      { id: "hover", name: "Hover" },
      { id: "focus", name: "Focus" },
      { id: "open", name: "Open" },
      { id: "one", name: "One draft" },
      { id: "two", name: "Two drafts" },
      { id: "many", name: "Many drafts" },
      { id: "none", name: "No drafts" },
      { id: "broken", name: "Missing pictures" },
      { id: "stress", name: "Stress" },
    ],
  },
};
