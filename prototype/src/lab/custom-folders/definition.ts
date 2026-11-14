import type { Exploration } from "../types.ts";

// Your own folders on the collection shelf, finished: frosted envelopes after Drafts, making and editing a folder in
// its header, and a picked colour shown as a pastel. Each state is seeded by scenarios.ts.
export const customFolders: Exploration = {
  id: "custom-folders",
  title: "Custom folders",
  place: { kind: "replica", path: "/collection" },
  stage: {
    kind: "states",
    controls: {
      pale: { kind: "range", label: "Unpicked stamps", min: 0.2, max: 0.9, step: 0.05, unit: "", default: 0.65 },
      titleSize: { kind: "range", label: "Title size", min: 1, max: 2.5, step: 0.125, unit: "rem", default: 1.75 },
      lightness: { kind: "range", label: "Pastel lightness", min: 0.75, max: 0.97, step: 0.01, unit: "", default: 0.88 },
      chroma: { kind: "range", label: "Pastel strength", min: 0.02, max: 0.16, step: 0.01, unit: "", default: 0.08 },
    },
    states: [
      { id: "default", name: "Default" },
      { id: "hover", name: "Hover" },
      { id: "focus", name: "Focus" },
      { id: "open", name: "Open folder" },
      { id: "empty", name: "Empty folder" },
      { id: "drafts", name: "Drafts open" },
      { id: "delete", name: "Delete question" },
      { id: "none", name: "No folders" },
      { id: "many", name: "Many folders" },
      { id: "making", name: "Making" },
      { id: "picking", name: "Picking" },
      { id: "no-name", name: "Empty name" },
      { id: "used-name", name: "Name in use" },
      { id: "no-match", name: "No search match" },
      { id: "colour", name: "Colour popover" },
      { id: "editing", name: "Editing" },
      { id: "leaving", name: "Leave question" },
      { id: "stress", name: "Stress" },
    ],
  },
};
