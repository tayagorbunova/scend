import type { Exploration } from "../types.ts";

export const wearLogCard: Exploration = {
  id: "wear-log-card",
  title: "Log hint",
  place: { kind: "replica", path: "/fragrance/8f50a1c4-684b-49ad-8aaa-066898fa3ff2" },
  stage: {
    kind: "versions",
    versions: [
      { id: "ticket", name: "Blank ticket", controls: {} },
      { id: "heading", name: "Beside This week", controls: {} },
      { id: "caption", name: "Under the brand", controls: {} },
    ],
  },
};
