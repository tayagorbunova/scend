import type { Controls, Exploration } from "../types.ts";

function buttonControls(radius: number, colour: string, speed: number): Controls {
  return {
    radius: { kind: "range", label: "Radius", min: 0, max: 32, step: 1, unit: "px", default: radius },
    colour: { kind: "colour", label: "Colour", default: colour },
    speed: { kind: "range", label: "Speed", min: 0, max: 1200, step: 20, unit: "ms", default: speed },
  };
}

export const example: Exploration = {
  id: "example",
  title: "Example button",
  place: { kind: "lab" },
  stage: {
    kind: "versions",
    versions: [
      { id: "quiet", name: "Quiet", controls: buttonControls(6, "#2b2b2b", 160) },
      { id: "bold", name: "Bold", controls: buttonControls(0, "#e0457b", 240) },
      { id: "playful", name: "Playful", controls: buttonControls(24, "#6b4de6", 520) },
    ],
  },
};
