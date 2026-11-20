import type { Exploration } from "../types.ts";

const STAMPS = ["Coco Mademoiselle", "Oud Wood", "Bleu de Chanel", "J’Adore", "Baccarat Rouge 540", "N°5"] as const;

export const comingSoon: Exploration = {
  id: "coming-soon",
  title: "Coming soon page",
  place: { kind: "lab" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "postmark",
        name: "Postmark",
        controls: {
          size: { kind: "range", label: "Stamp size", min: 6, max: 16, step: 0.5, unit: "rem", default: 10 },
          ink: { kind: "colour", label: "Ink", default: "#3d3d3d" },
          tilt: { kind: "range", label: "Postmark tilt", min: -30, max: 30, step: 1, unit: "deg", default: -12 },
          delay: { kind: "range", label: "Press delay", min: 0, max: 1500, step: 50, unit: "ms", default: 500 },
        },
      },
      {
        id: "envelope",
        name: "Envelope",
        controls: {
          paper: { kind: "colour", label: "Envelope", default: "#f3cdd3" },
          stamp: { kind: "choice", label: "Stamp", options: STAMPS, default: "Coco Mademoiselle" },
          tilt: { kind: "range", label: "Envelope tilt", min: -8, max: 8, step: 0.5, unit: "deg", default: -2 },
          peek: { kind: "range", label: "Stamps peeking", min: 0, max: 3, step: 1, unit: "", default: 3 },
        },
      },
      {
        id: "scatter",
        name: "Scatter",
        controls: {
          count: { kind: "range", label: "Stamps", min: 4, max: 10, step: 1, unit: "", default: 8 },
          size: { kind: "range", label: "Stamp size", min: 5, max: 12, step: 0.5, unit: "rem", default: 8 },
          drift: { kind: "range", label: "Drift", min: 0, max: 16, step: 1, unit: "px", default: 6 },
          wordmark: { kind: "range", label: "Wordmark", min: 10, max: 30, step: 1, unit: "rem", default: 18 },
        },
      },
      {
        id: "sheet",
        name: "Sheet",
        controls: {
          columns: { kind: "range", label: "Columns", min: 2, max: 5, step: 1, unit: "", default: 3 },
          interval: { kind: "range", label: "Print every", min: 300, max: 2500, step: 100, unit: "ms", default: 900 },
          gap: { kind: "range", label: "Gap", min: 0, max: 2, step: 0.125, unit: "rem", default: 0.5 },
        },
      },
      {
        id: "postcard",
        name: "Postcard",
        controls: {
          paper: { kind: "colour", label: "Card", default: "#fbf6f8" },
          headline: { kind: "range", label: "Headline", min: 1.75, max: 4, step: 0.125, unit: "rem", default: 2.75 },
          tilt: { kind: "range", label: "Card tilt", min: -6, max: 6, step: 0.5, unit: "deg", default: 1.5 },
          stamp: { kind: "choice", label: "Stamp", options: STAMPS, default: "Bleu de Chanel" },
        },
      },
    ],
  },
};
