import Konva from "konva";
import { StampState } from "./types";

export const EDITOR_WIDTH = 420;
export const EDITOR_HEIGHT = 600;
export const EDITOR_INSTRUCTIONS = `Select an object to edit it. Drag to move, corners to resize, and the top handle to rotate.
                            Focus the canvas: Tab/Shift+Tab select objects, arrow keys move, +/− resize, [ and ] rotate.
                            Tab at the last object leaves the canvas; Shift+Tab at the first goes back. Double-click or
                            double-tap text to type directly on the stamp.`;
export const EDITOR_FILTERS = [Konva.Filters.Noise];
export const STAMP_NOTCH_RADIUS = 5;
export const STAMP_NOTCH_SPACING = 15;
export const STAMP_CORNER_TO_NOTCH_CENTER = 15;
export const INITIAL_STAMP_STATE: StampState = {
  backgroundColor: "#E0458B",
  noise: 0.25,
  image: {
    src: "/editor/test-bottle.webp",
    x: EDITOR_WIDTH / 2,
    y: EDITOR_HEIGHT / 2,
    scaleX: 1,
    scaleY: 1,
    rotation: 0,
  },
  texts: [
    {
      id: "brand",
      text: "Jo Malone",
      x: 32,
      y: 32,
      fontSize: 32,
      fill: "#FFFFFF",
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
    },
    {
      id: "perfume",
      text: "Lime Basil & Mandarin",
      x: 32,
      y: 75,
      fontSize: 24,
      fill: "#FFFFFF",
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
    },
    {
      id: "date",
      text: "Sep 16 2026",
      x: 32,
      y: 548,
      fontSize: 20,
      fill: "#FFFFFF",
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
    },
  ],
};
