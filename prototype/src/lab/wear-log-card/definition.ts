import type { Exploration } from "../types.ts";

export const wearLogCard: Exploration = {
  id: "wear-log-card",
  title: "Card tabs",
  place: { kind: "replica", path: "/fragrance/8f50a1c4-684b-49ad-8aaa-066898fa3ff2" },
  stage: {
    kind: "states",
    controls: {},
    states: [
      { id: "diary", name: "Diary" },
      { id: "log", name: "Log" },
      { id: "empty", name: "No wears" },
      { id: "one", name: "One wear" },
      { id: "layered", name: "Layered" },
      { id: "bare", name: "Nothing filled in" },
      { id: "loading", name: "Loading" },
      { id: "failed", name: "Couldn't load" },
      { id: "many", name: "Many" },
      { id: "more-loading", name: "Loading more" },
      { id: "more-failed", name: "Couldn't load more" },
      { id: "stress", name: "Stress" },
    ],
  },
};
