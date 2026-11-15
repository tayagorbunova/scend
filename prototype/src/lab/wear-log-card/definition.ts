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
        id: "folder",
        name: "Folder",
        controls: {
          lift: { kind: "range", label: "Lift", min: 0, max: 16, step: 1, unit: "px", default: 6 },
          radius: { kind: "range", label: "Corner", min: 0, max: 16, step: 1, unit: "px", default: 8 },
          pad: { kind: "range", label: "Side room", min: 4, max: 24, step: 1, unit: "px", default: 14 },
          gap: { kind: "range", label: "Tab gap", min: 1, max: 4, step: 0.25, unit: "rem", default: 2.5 },
          weight: { kind: "range", label: "Line", min: 1, max: 2.5, step: 0.25, unit: "px", default: 1.5 },
          mark: { kind: "choice", label: "Wave mark", options: ["Wave", "None"], default: "Wave" },
        },
      },
      {
        id: "manila",
        name: "Manila",
        controls: {
          slant: { kind: "range", label: "Slant", min: 0, max: 20, step: 1, unit: "px", default: 10 },
          lift: { kind: "range", label: "Lift", min: 0, max: 16, step: 1, unit: "px", default: 6 },
          foot: { kind: "range", label: "Foot", min: 0, max: 16, step: 1, unit: "px", default: 10 },
          gap: { kind: "range", label: "Tab gap", min: 1, max: 4, step: 0.25, unit: "rem", default: 3 },
          weight: { kind: "range", label: "Line", min: 1, max: 2.5, step: 0.25, unit: "px", default: 1.5 },
          mark: { kind: "choice", label: "Wave mark", options: ["Wave", "None"], default: "None" },
        },
      },
      {
        id: "files",
        name: "Files",
        controls: {
          drop: { kind: "range", label: "Back tab drop", min: 0, max: 12, step: 1, unit: "px", default: 5 },
          lift: { kind: "range", label: "Lift", min: 0, max: 16, step: 1, unit: "px", default: 6 },
          radius: { kind: "range", label: "Corner", min: 0, max: 16, step: 1, unit: "px", default: 8 },
          gap: { kind: "range", label: "Tab gap", min: 1, max: 4, step: 0.25, unit: "rem", default: 2.5 },
          weight: { kind: "range", label: "Line", min: 1, max: 2.5, step: 0.25, unit: "px", default: 1.5 },
          mark: { kind: "choice", label: "Wave mark", options: ["Wave", "None"], default: "None" },
        },
      },
    ],
  },
};
