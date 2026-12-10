import type { Exploration } from "../types.ts";

export const cardActions: Exploration = {
  id: "card-actions",
  title: "Fragrance card actions",
  place: { kind: "lab" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "typed",
        name: "Typed",
        controls: {
          size: { kind: "range", label: "Text size", min: 11, max: 15, step: 0.5, unit: "px", default: 12 },
          gap: { kind: "range", label: "Gap", min: 4, max: 32, step: 2, unit: "px", default: 16 },
          layout: { kind: "choice", label: "Layout", options: ["Split", "Row"], default: "Split" },
          underline: { kind: "choice", label: "Underline", options: ["None", "Soft"], default: "None" },
        },
      },
      {
        id: "keys",
        name: "Paper keys",
        controls: {
          labels: { kind: "choice", label: "Labels", options: ["Icon + word", "Words", "Icons"], default: "Icons" },
          height: { kind: "range", label: "Height", min: 24, max: 36, step: 1, unit: "px", default: 30 },
          paper: { kind: "range", label: "Paper", min: 20, max: 100, step: 5, unit: "%", default: 55 },
          radius: { kind: "range", label: "Corners", min: 0, max: 18, step: 1, unit: "px", default: 4 },
          layout: { kind: "choice", label: "Layout", options: ["Split", "Row"], default: "Split" },
        },
      },
      {
        id: "hanging",
        name: "Hanging tabs",
        controls: {
          depth: { kind: "range", label: "Depth", min: 28, max: 52, step: 1, unit: "px", default: 36 },
          padding: { kind: "range", label: "Padding", min: 8, max: 24, step: 1, unit: "px", default: 16 },
          radius: { kind: "range", label: "Corners", min: 0, max: 12, step: 1, unit: "px", default: 6 },
          layout: { kind: "choice", label: "Layout", options: ["Split", "Row"], default: "Split" },
        },
      },
      {
        id: "tucked",
        name: "Tucked",
        controls: {
          trigger: { kind: "choice", label: "Menu button", options: ["Dots", "Word"], default: "Dots" },
          place: { kind: "choice", label: "Menu place", options: ["By the stamp", "After back"], default: "By the stamp" },
          back: { kind: "choice", label: "Back", options: ["Arrow + word", "Word"], default: "Arrow + word" },
        },
      },
    ],
  },
};
