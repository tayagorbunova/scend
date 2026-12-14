import type { Control, Exploration } from "../types.ts";

function range(label: string, min: number, max: number, value: number): Control {
  return { kind: "range", label, min, max, step: 1, unit: "px", default: value };
}

export const stampEdge: Exploration = {
  id: "stamp-edge",
  title: "Stamp edge",
  place: { kind: "replica", path: "/collection?panel=editor/8f50a1c4-684b-49ad-8aaa-066898fa3ff2" },
  stage: {
    kind: "versions",
    versions: [
      { id: "perforated", name: "Perforated", controls: { notchSize: range("Notch size", 5, 16, 10) } },
      { id: "plain", name: "Plain", controls: { cornerRadius: range("Corner radius", 0, 60, 12) } },
      { id: "wavy", name: "Wavy", controls: { waveSize: range("Wave size", 3, 12, 7) } },
    ],
  },
};
