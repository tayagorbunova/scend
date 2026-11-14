import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import type { StampBorder } from "@/features/editor/state/editor-state";
import { STAMP_NOTCH_RADIUS } from "@/lib/stamp-outline-path";

export const BORDER_THICKNESS = { min: 2, max: 48, default: 20 };

export const DEFAULT_BORDER_COLOR: StampBorder["color"] = "#fbf6ec";

export function getWindowInset(border: StampBorder) {
  return STAMP_NOTCH_RADIUS + border.thickness;
}

export function getContentTransform(border: StampBorder | null) {
  const scale = border ? (STAMP_WIDTH - 2 * getWindowInset(border)) / STAMP_WIDTH : 1;

  return {
    x: (STAMP_WIDTH * (1 - scale)) / 2,
    y: (STAMP_HEIGHT * (1 - scale)) / 2,
    scale,
  };
}
