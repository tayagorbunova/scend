import { STAMP_HEIGHT, STAMP_WIDTH, type StampDesign } from "@scend/contracts";
import { DEFAULT_TEXT_COLOR } from "./editor-config";

const DEFAULT_BACKGROUND_COLOR = "#e0458b";
const DEFAULT_NOISE = 0.25;
const DEFAULT_SCALE = 1;
const DEFAULT_ROTATION = 0;

export const INITIAL_STAMP: StampDesign = {
  backgroundColor: DEFAULT_BACKGROUND_COLOR,
  noise: DEFAULT_NOISE,
  image: {
    src: "/editor/test-bottle.webp",
    x: STAMP_WIDTH / 2,
    y: STAMP_HEIGHT / 2,
    scaleX: DEFAULT_SCALE,
    scaleY: DEFAULT_SCALE,
    rotation: DEFAULT_ROTATION,
  },
  texts: [
    {
      id: "brand",
      text: "Jo Malone",
      x: 32,
      y: 32,
      fontSize: 32,
      fill: DEFAULT_TEXT_COLOR,
      scaleX: DEFAULT_SCALE,
      scaleY: DEFAULT_SCALE,
      rotation: DEFAULT_ROTATION,
    },
    {
      id: "perfume",
      text: "Lime Basil & Mandarin",
      x: 32,
      y: 75,
      fontSize: 24,
      fill: DEFAULT_TEXT_COLOR,
      scaleX: DEFAULT_SCALE,
      scaleY: DEFAULT_SCALE,
      rotation: DEFAULT_ROTATION,
    },
    {
      id: "date",
      text: "Sep 16 2026",
      x: 32,
      y: 548,
      fontSize: 20,
      fill: DEFAULT_TEXT_COLOR,
      scaleX: DEFAULT_SCALE,
      scaleY: DEFAULT_SCALE,
      rotation: DEFAULT_ROTATION,
    },
  ],
};
