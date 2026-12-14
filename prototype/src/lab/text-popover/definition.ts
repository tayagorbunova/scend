import type { Control, Exploration } from "../types.ts";

function px(label: string, min: number, max: number, value: number): Control {
  return { kind: "range", label, min, max, step: 1, unit: "px", default: value };
}

function font(value: string): Control {
  return { kind: "choice", label: "Font", options: ["Stamp font", "Interface font"], default: value };
}

export const textPopover: Exploration = {
  id: "text-popover",
  title: "Text popover",
  place: { kind: "replica", path: "/collection?panel=editor/8f50a1c4-684b-49ad-8aaa-066898fa3ff2" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "list",
        name: "List",
        controls: { font: font("Interface font"), rowHeight: px("Row height", 28, 48, 32), maxSize: px("Max size", 40, 200, 96) },
      },
      {
        id: "inline",
        name: "Type here",
        controls: {
          font: font("Stamp font"),
          maxLines: { kind: "range", label: "Max lines", min: 1, max: 5, step: 1, unit: "", default: 3 },
          gap: px("Gap", 4, 20, 8),
        },
      },
      {
        id: "specimen",
        name: "Specimen",
        controls: {
          steps: { kind: "choice", label: "Sizes", options: ["S M L", "S M L Title"], default: "S M L Title" },
          preview: { kind: "range", label: "Preview scale", min: 0.3, max: 1, step: 0.05, unit: "×", default: 0.6 },
        },
      },
    ],
  },
};
