import Konva from "konva";
import { STAMP_HEIGHT, STAMP_WIDTH, type StampImage } from "@scend/contracts";

export const DEFAULT_TEXT_COLOR = "#ffffff";

export const DEFAULT_PHOTO_PLACEMENT: Omit<StampImage, "imageId"> = {
  x: STAMP_WIDTH / 2,
  y: STAMP_HEIGHT / 2,
  scaleX: 1,
  scaleY: 1,
  rotation: 0,
};

export const MAX_STAMP_SCALE = 1.25;

export const TEXT_BOX_WIDTH = 320;
export const TEXT_PADDING = 4;
export const TEXT_LINE_HEIGHT = 1.2;

export const EDITOR_FILTERS = [Konva.Filters.Noise];
