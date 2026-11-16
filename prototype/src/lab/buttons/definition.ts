import type { Exploration } from "../types.ts";

export const buttons: Exploration = {
  id: "buttons",
  title: "Every button in the app",
  place: { kind: "lab" },
  stage: { kind: "states", controls: {}, states: [{ id: "all", name: "All buttons" }] },
};
