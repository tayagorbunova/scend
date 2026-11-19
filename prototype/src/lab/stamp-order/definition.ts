import type { Control, Exploration } from "../types.ts";

const SLIDE: Control = { kind: "range", label: "Slide aside", min: 0, max: 600, step: 10, unit: "ms", default: 260 };
const GAP: Control = { kind: "range", label: "Gap stamp", min: 0, max: 0.6, step: 0.05, unit: "", default: 0.2 };

export const stampOrder: Exploration = {
  id: "stamp-order",
  title: "Stamp order",
  place: { kind: "replica", path: "/collection" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "flat",
        name: "Flat",
        controls: {
          slide: SLIDE,
          gap: GAP,
          tilt: { kind: "range", label: "Picture tilt", min: 0, max: 12, step: 1, unit: "deg", default: 0 },
        },
      },
      {
        id: "lifted",
        name: "Lifted",
        controls: {
          slide: SLIDE,
          gap: GAP,
          lift: { kind: "range", label: "Lift", min: 1, max: 1.3, step: 0.01, unit: "×", default: 1.08 },
          straighten: { kind: "range", label: "Straighten", min: 0, max: 800, step: 20, unit: "ms", default: 280 },
          hold: { kind: "range", label: "Phone hold", min: 100, max: 600, step: 25, unit: "ms", default: 300 },
        },
      },
    ],
  },
};
