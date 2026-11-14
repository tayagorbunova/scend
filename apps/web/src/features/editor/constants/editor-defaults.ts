import { STAMP_HEIGHT, STAMP_WIDTH, type StampDesign } from "@scend/contracts";
import type { StampBorder, StampText } from "../types/editor-state";

export const DEFAULT_TEXT_COLOR = "#ffffff";

export const NEW_TEXT: Omit<StampText, "id"> = {
  text: "New text",
  x: 50,
  y: 260,
  fontSize: 24,
  fill: DEFAULT_TEXT_COLOR,
  scaleX: 1,
  scaleY: 1,
  rotation: 0,
};

export const NEW_BORDER: Omit<StampBorder, "kind"> = {
  thickness: 20,
  captionRatio: 7.5,
  color: "#ffffff",
};

export const DEFAULT_PHOTO_PLACEMENT: NonNullable<StampDesign["photoPlacement"]> = {
  x: STAMP_WIDTH / 2,
  y: STAMP_HEIGHT / 2,
  scaleX: 1,
  scaleY: 1,
  rotation: 0,
};
