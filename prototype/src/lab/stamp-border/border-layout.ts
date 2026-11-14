import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import type { StampBorder } from "@/features/editor/state/editor-state";
import { STAMP_NOTCH_RADIUS } from "@/lib/stamp-outline-path";

export const BORDER_THICKNESS = { min: 2, max: 48, default: 20 };

export const CAPTION_RATIO = { min: 1.5, default: 7.5 };

const MIN_WINDOW_HEIGHT = STAMP_HEIGHT / 2;

export const DEFAULT_BORDER_COLOR: Record<StampBorder["kind"], StampBorder["color"]> = {
  frame: "#fbf6ec",
  caption: "#fbf6ec",
  line: "#c98b5a",
};

export type BorderWindow = { x: number; y: number; width: number; height: number };

function getSide(border: StampBorder) {
  return STAMP_NOTCH_RADIUS + border.thickness;
}

function getBottom(border: StampBorder) {
  if (border.kind !== "caption") {
    return getSide(border);
  }

  const caption = STAMP_NOTCH_RADIUS + border.thickness * border.captionRatio;

  return Math.min(caption, STAMP_HEIGHT - getSide(border) - MIN_WINDOW_HEIGHT);
}

export function getBorderWindow(border: StampBorder): BorderWindow {
  const side = getSide(border);

  return {
    x: side,
    y: side,
    width: STAMP_WIDTH - 2 * side,
    height: STAMP_HEIGHT - side - getBottom(border),
  };
}

export function getCaptionRatio(border: StampBorder, windowBottom: number) {
  const top = Math.max(windowBottom, getSide(border) + MIN_WINDOW_HEIGHT);
  const ratio = (STAMP_HEIGHT - top - STAMP_NOTCH_RADIUS) / border.thickness;

  return Math.max(ratio, CAPTION_RATIO.min);
}

export function getMaxCaptionRatio(border: StampBorder) {
  return getCaptionRatio(border, 0);
}

export function getCaptionHeight(border: StampBorder) {
  return border.thickness * Math.min(border.captionRatio, getMaxCaptionRatio(border));
}

export function getCaptionHeightRange(border: StampBorder) {
  return {
    min: Math.ceil(border.thickness * CAPTION_RATIO.min),
    max: Math.floor(border.thickness * getMaxCaptionRatio(border)),
  };
}

export function getContentTransform(border: StampBorder | null) {
  if (!border || border.kind === "line") {
    return { x: 0, y: 0, scale: 1 };
  }

  const window = getBorderWindow(border);
  const scale = Math.min(window.width / STAMP_WIDTH, window.height / STAMP_HEIGHT);

  return {
    x: window.x + (window.width - STAMP_WIDTH * scale) / 2,
    y: window.y + (window.height - STAMP_HEIGHT * scale) / 2,
    scale,
  };
}
