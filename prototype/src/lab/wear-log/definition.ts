import type { Exploration } from "../types.ts";

export const wearLogHistory: Exploration = {
  id: "wear-log-history",
  title: "Wear log history",
  place: { kind: "replica", path: "/lab/wear-log" },
  stage: {
    kind: "versions",
    versions: [
      { id: "list", name: "List", controls: {} },
      {
        id: "month",
        name: "Month",
        controls: {
          cellHeight: { kind: "range", label: "Cell height", min: 3.5, max: 8, step: 0.25, unit: "rem", default: 5.5 },
          stampWidth: { kind: "range", label: "Stamp width", min: 1.25, max: 3.5, step: 0.125, unit: "rem", default: 2.25 },
          fan: { kind: "range", label: "Pile tilt", min: 0, max: 20, step: 1, unit: "deg", default: 8 },
          expand: { kind: "range", label: "Opened day width", min: 2, max: 6, step: 0.5, unit: "fr", default: 3.5 },
        },
      },
      {
        id: "week",
        name: "Week",
        controls: {
          cellHeight: { kind: "range", label: "Day height", min: 8, max: 20, step: 0.5, unit: "rem", default: 12 },
          stampWidth: { kind: "range", label: "Stamp width", min: 2, max: 4.5, step: 0.125, unit: "rem", default: 3 },
          expand: { kind: "range", label: "Opened day width", min: 2, max: 6, step: 0.5, unit: "fr", default: 3.5 },
          names: { kind: "choice", label: "Names", options: ["Show", "Hide"], default: "Show" },
        },
      },
      {
        id: "postmarked",
        name: "Postmarked",
        controls: {
          stampWidth: { kind: "range", label: "Stamp width", min: 3, max: 8, step: 0.25, unit: "rem", default: 6 },
          tilt: { kind: "range", label: "Tilt", min: 0, max: 10, step: 0.5, unit: "deg", default: 1 },
          spread: { kind: "range", label: "Layer spread", min: 0.1, max: 0.65, step: 0.05, unit: "stamps", default: 0.15 },
          markSize: { kind: "range", label: "Postmark size", min: 0.5, max: 1.4, step: 0.05, unit: "stamps", default: 0.85 },
          markX: { kind: "range", label: "Postmark across", min: -0.2, max: 0.9, step: 0.05, unit: "stamps", default: 0.3 },
          markY: { kind: "range", label: "Postmark up/down", min: -0.3, max: 0.9, step: 0.05, unit: "stamps", default: 0.1 },
          waveLength: { kind: "range", label: "Wave length", min: 0.3, max: 2, step: 0.05, unit: "stamps", default: 0.9 },
          ink: { kind: "choice", label: "Ink", options: ["Pink", "Black", "Occasion", "Mood", "Weather"], default: "Occasion" },
          centre: { kind: "choice", label: "Centre", options: ["Emoji", "Year"], default: "Emoji" },
          lines: { kind: "choice", label: "Lines", options: ["Waves", "Straight", "None"], default: "Waves" },
          postmark: { kind: "choice", label: "Postmark", options: ["On", "Off"], default: "Off" },
          card: { kind: "choice", label: "Card", options: ["Paper", "None"], default: "None" },
          frame: { kind: "choice", label: "Frame", options: ["Solid", "Dashed", "None"], default: "None" },
          frameInset: { kind: "range", label: "Frame inset", min: 0, max: 3, step: 0.125, unit: "rem", default: 0 },
          backgroundMarks: { kind: "range", label: "Background marks", min: 0, max: 0.6, step: 0.02, unit: "", default: 0 },
        },
      },
      {
        id: "postcards",
        name: "Postcards",
        controls: {
          tileWidth: { kind: "range", label: "Tile width", min: 8, max: 18, step: 0.5, unit: "rem", default: 9.5 },
          ink: { kind: "choice", label: "Ink", options: ["By type", "By answer"], default: "By type" },
          texture: { kind: "choice", label: "Texture", options: ["On", "Off"], default: "On" },
          scatter: { kind: "range", label: "Scatter", min: 0, max: 1, step: 0.05, unit: "", default: 0.5 },
          markSize: { kind: "range", label: "Postmark size", min: 0.7, max: 1.4, step: 0.05, unit: "×", default: 1 },
        },
      },
    ],
  },
};
