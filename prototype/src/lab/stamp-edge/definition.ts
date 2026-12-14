import type { Exploration } from "../types.ts";

export const stampEdge: Exploration = {
  id: "stamp-edge",
  title: "Stamp edge",
  place: { kind: "replica", path: "/collection?panel=editor/8f50a1c4-684b-49ad-8aaa-066898fa3ff2" },
  stage: {
    kind: "states",
    controls: {},
    states: [
      { id: "perforated", name: "Perforated" },
      { id: "plain", name: "Plain" },
      { id: "wavy", name: "Wavy" },
      { id: "smallest-notches", name: "Smallest notches" },
      { id: "largest-notches", name: "Largest notches" },
      { id: "square-corners", name: "Square corners" },
      { id: "roundest-corners", name: "Roundest corners" },
      { id: "smallest-waves", name: "Smallest waves" },
      { id: "largest-waves", name: "Largest waves" },
      { id: "even-frame", name: "Even frame" },
      { id: "caption-frame", name: "Caption frame" },
      { id: "line-frame", name: "Line frame" },
      { id: "thinnest-frame", name: "Thinnest frame" },
      { id: "stress", name: "Stress" },
    ],
  },
};
