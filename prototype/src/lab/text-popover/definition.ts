import type { Control, Exploration } from "../types.ts";

function px(label: string, min: number, max: number, value: number): Control {
  return { kind: "range", label, min, max, step: 1, unit: "px", default: value };
}

export const textPopover: Exploration = {
  id: "text-popover",
  title: "Text popover",
  place: { kind: "replica", path: "/collection?panel=editor/8f50a1c4-684b-49ad-8aaa-066898fa3ff2" },
  stage: {
    kind: "states",
    controls: {
      font: { kind: "choice", label: "Font", options: ["Stamp font", "Interface font"], default: "Interface font" },
      rowHeight: px("Row height", 28, 48, 32),
      maxSize: px("Max size", 40, 200, 96),
    },
    states: [
      { id: "default", name: "Default" },
      { id: "hovered", name: "Hovered" },
      { id: "nothing-selected", name: "Nothing selected" },
      { id: "editing", name: "Editing" },
      { id: "one-text", name: "One text" },
      { id: "empty", name: "Empty" },
      { id: "many", name: "Many" },
      { id: "limit", name: "Limit reached" },
      { id: "stress", name: "Stress" },
    ],
  },
};
