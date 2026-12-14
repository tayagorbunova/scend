import type { Control, Exploration } from "../types.ts";

function range(label: string, min: number, max: number, value: number, unit = "px"): Control {
  return { kind: "range", label, min, max, step: 1, unit, default: value };
}

export const stampEdge: Exploration = {
  id: "stamp-edge",
  title: "Stamp edge",
  place: { kind: "replica", path: "/collection?panel=editor/8f50a1c4-684b-49ad-8aaa-066898fa3ff2" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "perforated",
        name: "Perforated",
        controls: { holeSize: range("Hole size", 4, 16, 10), spacing: range("Spacing", 16, 48, 30) },
      },
      {
        id: "plain",
        name: "Plain",
        controls: { cornerRadius: range("Corner radius", 0, 60, 12) },
      },
      {
        id: "wavy",
        name: "Wavy",
        controls: { depth: range("Depth", 2, 16, 7), waveLength: range("Wave length", 16, 60, 34) },
      },
      {
        id: "deckle",
        name: "Deckle",
        controls: {
          roughness: range("Roughness", 4, 20, 10),
          grain: range("Grain", 6, 30, 14),
          variation: range("Variation", 1, 20, 1, ""),
        },
      },
    ],
  },
};
