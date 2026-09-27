import type { StampDesign, StampTextBlock } from "@scend/contracts";
import { DEFAULT_TEXT_COLOR } from "./editor-config";

const DEFAULT_BACKGROUND_COLOR = "#e0458b";
const DEFAULT_NOISE = 0.25;
const DEFAULT_SCALE = 1;
const DEFAULT_ROTATION = 0;

type TemplateText = Omit<StampTextBlock, "id" | "text">;

type StampTemplate = Pick<StampDesign, "backgroundColor" | "noise"> & {
  texts: Record<"brand" | "perfume" | "date", TemplateText>;
};

export const STAMP_TEMPLATE: StampTemplate = {
  backgroundColor: DEFAULT_BACKGROUND_COLOR,
  noise: DEFAULT_NOISE,
  texts: {
    brand: {
      x: 32,
      y: 32,
      fontSize: 32,
      fill: DEFAULT_TEXT_COLOR,
      scaleX: DEFAULT_SCALE,
      scaleY: DEFAULT_SCALE,
      rotation: DEFAULT_ROTATION,
    },
    perfume: {
      x: 32,
      y: 75,
      fontSize: 24,
      fill: DEFAULT_TEXT_COLOR,
      scaleX: DEFAULT_SCALE,
      scaleY: DEFAULT_SCALE,
      rotation: DEFAULT_ROTATION,
    },
    date: {
      x: 32,
      y: 548,
      fontSize: 20,
      fill: DEFAULT_TEXT_COLOR,
      scaleX: DEFAULT_SCALE,
      scaleY: DEFAULT_SCALE,
      rotation: DEFAULT_ROTATION,
    },
  },
};
