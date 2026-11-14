import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import type { StampBorder } from "@/features/editor/state/editor-state";
import { STAMP_NOTCH_RADIUS } from "@/lib/stamp-outline-path";

export const BORDER_THICKNESS = { min: 2, max: 48, default: 20 };

export const DEFAULT_BORDER_COLOR: StampBorder["color"] = "#fbf6ec";

export type BorderWindow = { x: number; y: number; width: number; height: number };

export function getBorderWindow(border: StampBorder, bottomFactor: number): BorderWindow {
  const side = STAMP_NOTCH_RADIUS + border.thickness;
  const bottom = border.kind === "caption" ? STAMP_NOTCH_RADIUS + border.thickness * bottomFactor : side;

  return { x: side, y: side, width: STAMP_WIDTH - 2 * side, height: STAMP_HEIGHT - side - bottom };
}

export function getContentTransform(border: StampBorder | null, bottomFactor: number) {
  if (!border) {
    return { x: 0, y: 0, scale: 1 };
  }

  const window = getBorderWindow(border, bottomFactor);
  const scale = Math.min(window.width / STAMP_WIDTH, window.height / STAMP_HEIGHT);

  return {
    x: window.x + (window.width - STAMP_WIDTH * scale) / 2,
    y: window.y + (window.height - STAMP_HEIGHT * scale) / 2,
    scale,
  };
}
