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
        },
      },
    ],
  },
};
