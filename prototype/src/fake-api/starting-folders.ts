import type { StoredFolder } from "./database";
import { STAMP } from "./starting-wears";

// Realistic names and sizes: one empty and one with a single stamp. Colours as people might pick them, strong and
// bright, to show they all turn into matching pastels.
export const STARTING_FOLDERS: StoredFolder[] = [
  {
    id: "6eaa8f49-c64e-4976-a50f-3382f02d910f",
    name: "Summer",
    color: "#ff3b30",
    stampIds: [STAMP.coco, STAMP.bleu, STAMP.jadore, STAMP.n5, STAMP.baccarat],
    createdAt: "2026-11-01T10:00:00.000Z",
  },
  {
    id: "acc62e14-cb9d-4b16-ab14-73e99dbb2690",
    name: "Office",
    color: "#2f6fde",
    stampIds: [STAMP.oud, STAMP.woodSage, STAMP.lime],
    createdAt: "2026-11-02T10:00:00.000Z",
  },
  { id: "37122122-f3b9-47ca-85db-f0e1b518046b", name: "Date night", color: "#7b2cbf", stampIds: [], createdAt: "2026-11-03T10:00:00.000Z" },
  {
    id: "62123adf-28b2-4e2c-a545-fcbb5637e41c",
    name: "Gifts from Mum",
    color: "#ffd60a",
    stampIds: [STAMP.n5],
    createdAt: "2026-11-04T10:00:00.000Z",
  },
];
