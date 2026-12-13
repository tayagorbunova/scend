import type { Exploration } from "../types.ts";

const COCO_MADEMOISELLE = "8f50a1c4-684b-49ad-8aaa-066898fa3ff2";

export const textIcon: Exploration = {
  id: "text-icon",
  title: "Text icon",
  place: { kind: "replica", path: `/collection?panel=editor/${COCO_MADEMOISELLE}` },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "pair",
        name: "Pair",
        controls: {
          size: { kind: "range", label: "Size", min: 12, max: 22, step: 0.5, unit: "/20", default: 17 },
          weight: { kind: "range", label: "Weight", min: 400, max: 500, step: 10, unit: "", default: 500 },
          spacing: { kind: "range", label: "Spacing", min: -1.5, max: 1, step: 0.1, unit: "/20", default: -0.4 },
        },
      },
    ],
  },
};
