import type { Exploration } from "../types.ts";

// The finished New wear panel: Ticket, Bubbles, Roll and In place won; each state is fed by a scenario in scenarios.ts.
export const wearForm: Exploration = {
  id: "wear-form",
  title: "New wear panel",
  place: { kind: "replica", path: "/history/new" },
  stage: {
    kind: "states",
    controls: {
      duration: { kind: "range", label: "Picker fade", min: 100, max: 500, step: 20, unit: "ms", default: 300 },
      rise: { kind: "range", label: "Picker rise", min: 0, max: 24, step: 2, unit: "px", default: 12 },
    },
    states: [
      { id: "default", name: "Default" },
      { id: "picking", name: "Picking" },
      { id: "search-empty", name: "No search results" },
      { id: "first-wear", name: "First wear" },
      { id: "no-stamps", name: "No stamps" },
      { id: "calendar", name: "Calendar" },
      { id: "filled", name: "Filled" },
      { id: "layered", name: "Many layered" },
      { id: "saving", name: "Saving" },
      { id: "save-failed", name: "Save failed" },
      { id: "leave-prompt", name: "Leave prompt" },
      { id: "editing", name: "Editing" },
      { id: "delete-confirm", name: "Delete confirm" },
      { id: "deleting", name: "Deleting" },
      { id: "delete-failed", name: "Delete failed" },
      { id: "loading", name: "Loading" },
      { id: "not-found", name: "Not found" },
      { id: "stress", name: "Stress" },
    ],
  },
};
