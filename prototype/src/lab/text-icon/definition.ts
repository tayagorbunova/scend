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
        id: "plain",
        name: "Plain",
        controls: {
          size: { kind: "range", label: "Size", min: 10, max: 18, step: 0.5, unit: "/20", default: 15 },
          weight: { kind: "range", label: "Weight", min: 1.5, max: 3.5, step: 0.1, unit: "/20", default: 2.6 },
          roundness: { kind: "range", label: "Roundness", min: 0, max: 1.5, step: 0.1, unit: "/20", default: 0.4 },
        },
      },
      {
        id: "tile",
        name: "Tile",
        controls: {
          tileRadius: { kind: "range", label: "Tile radius", min: 0, max: 8, step: 0.5, unit: "/20", default: 4.5 },
          size: { kind: "range", label: "T size", min: 6, max: 14, step: 0.5, unit: "/20", default: 10 },
          weight: { kind: "range", label: "T weight", min: 1.5, max: 3.5, step: 0.1, unit: "/20", default: 2.4 },
        },
      },
      {
        id: "framed",
        name: "Framed",
        controls: {
          frameRadius: { kind: "range", label: "Frame radius", min: 0, max: 8, step: 0.5, unit: "/20", default: 4.5 },
          frameWeight: { kind: "range", label: "Frame weight", min: 1, max: 2.5, step: 0.05, unit: "/20", default: 1.6 },
          size: { kind: "range", label: "T size", min: 6, max: 13, step: 0.5, unit: "/20", default: 9 },
          weight: { kind: "range", label: "T weight", min: 1.5, max: 3.5, step: 0.1, unit: "/20", default: 2.2 },
        },
      },
      {
        id: "pair",
        name: "Pair",
        controls: {
          size: { kind: "range", label: "Size", min: 12, max: 22, step: 0.5, unit: "/20", default: 17 },
          weight: { kind: "range", label: "Weight", min: 400, max: 500, step: 10, unit: "", default: 500 },
          spacing: { kind: "range", label: "Spacing", min: -1.5, max: 1, step: 0.1, unit: "/20", default: -0.4 },
        },
      },
      {
        id: "editorial",
        name: "Editorial",
        controls: {
          size: { kind: "range", label: "Size", min: 14, max: 26, step: 0.5, unit: "/20", default: 22 },
          weight: { kind: "range", label: "Weight", min: 300, max: 900, step: 25, unit: "", default: 600 },
        },
      },
    ],
  },
};
