import type { Exploration } from "../types.ts";

// Your folders' frosted paper takes a colour, keeping the frost, white edges and blur; Drafts stays white. In Your
// pick, each folder has a colour chosen with the colour picker, turned into a pastel with the same hue.
export const folderColours: Exploration = {
  id: "folder-colours",
  title: "Folder colours",
  place: { kind: "replica", path: "/collection" },
  stage: {
    kind: "versions",
    versions: [
      { id: "plain", name: "Plain", controls: {} },
      {
        id: "pastel",
        name: "Pastel",
        controls: {
          amount: { kind: "range", label: "Colour", min: 0, max: 100, step: 5, unit: "%", default: 55 },
        },
      },
      {
        id: "stamps",
        name: "From stamps",
        controls: {
          amount: { kind: "range", label: "Colour", min: 0, max: 100, step: 5, unit: "%", default: 40 },
        },
      },
      {
        id: "deep",
        name: "Deep",
        controls: {
          amount: { kind: "range", label: "Colour", min: 0, max: 100, step: 5, unit: "%", default: 80 },
        },
      },
      {
        id: "picked",
        name: "Your pick",
        controls: {
          amount: { kind: "range", label: "Colour", min: 0, max: 100, step: 5, unit: "%", default: 100 },
          lightness: { kind: "range", label: "Lightness", min: 0.75, max: 0.97, step: 0.01, unit: "", default: 0.88 },
          chroma: { kind: "range", label: "Strength", min: 0.02, max: 0.16, step: 0.01, unit: "", default: 0.08 },
        },
      },
    ],
  },
};
