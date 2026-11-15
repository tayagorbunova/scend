import type { Exploration } from "../types.ts";

export const wearLogCard: Exploration = {
  id: "wear-log-card",
  title: "Card wears",
  place: { kind: "replica", path: "/fragrance/8f50a1c4-684b-49ad-8aaa-066898fa3ff2" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "strip",
        name: "Strip",
        controls: {
          height: { kind: "range", label: "Strip height", min: 2.5, max: 5, step: 0.25, unit: "rem", default: 3.25 },
          stub: { kind: "range", label: "Date stub", min: 3.5, max: 6, step: 0.25, unit: "rem", default: 4.5 },
          stamp: { kind: "range", label: "Layered stamp", min: 2, max: 4, step: 0.25, unit: "rem", default: 2.5 },
        },
      },
      {
        id: "postmarks",
        name: "Postmarks",
        controls: {
          mark: { kind: "range", label: "Mark size", min: 4, max: 8, step: 0.25, unit: "rem", default: 5.5 },
          tilt: { kind: "range", label: "Tilt", min: 0, max: 15, step: 1, unit: "°", default: 6 },
          ink: { kind: "choice", label: "Ink", options: ["Accent", "Text"], default: "Accent" },
        },
      },
      {
        id: "diary",
        name: "Diary",
        controls: {
          gap: { kind: "range", label: "Entry gap", min: 1, max: 3, step: 0.25, unit: "rem", default: 1.5 },
        },
      },
    ],
  },
};
