import { STAMP_HEIGHT, STAMP_WIDTH, type StampDesign } from "@scend/contracts";
import { DEFAULT_STAMP_EDGE } from "@/lib/stamp-outline";
import type { EdgeChoice, StampFrame, StampText } from "../types/editor-state";

export const DEFAULT_TEXT_COLOR = "#ffffff";

export const NEW_TEXT: Omit<StampText, "id" | "zIndex"> = {
  text: "New text",
  x: 50,
  y: 260,
  fontSize: 24,
  fill: DEFAULT_TEXT_COLOR,
  scaleX: 1,
  scaleY: 1,
  rotation: 0,
};

export const DEFAULT_EDGE_SIZES: EdgeChoice["sizes"] = {
  perforated: DEFAULT_STAMP_EDGE.size,
  plain: 12,
  wavy: 7,
};

export const NEW_FRAME: Omit<StampFrame, "kind" | "zIndex"> = {
  thickness: 20,
  captionRatio: 7.5,
  color: "#ffffff",
};

export const DEFAULT_PHOTO_PLACEMENT: Omit<StampDesign["photoPlacements"][number], "zIndex"> = {
  x: STAMP_WIDTH / 2,
  y: STAMP_HEIGHT / 2,
  scaleX: 1,
  scaleY: 1,
  rotation: 0,
};
