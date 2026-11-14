import { MIN_CAPTION_RATIO, STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import { STAMP_NOTCH_RADIUS } from "@/lib/stamp-outline-path";
import type { StampBorder } from "../types/editor-state";

const MIN_WINDOW_HEIGHT = STAMP_HEIGHT / 2;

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

  return Math.max(ratio, MIN_CAPTION_RATIO);
}

export function getCaptionEdgeRange(border: StampBorder) {
  return {
    min: getSide(border) + MIN_WINDOW_HEIGHT,
    max: STAMP_HEIGHT - STAMP_NOTCH_RADIUS - border.thickness * MIN_CAPTION_RATIO,
  };
}

function getMaxCaptionRatio(border: StampBorder) {
  return getCaptionRatio(border, 0);
}

export function getCaptionHeight(border: StampBorder) {
  return border.thickness * Math.min(border.captionRatio, getMaxCaptionRatio(border));
}

export function getCaptionHeightRange(border: StampBorder) {
  return {
    min: Math.ceil(border.thickness * MIN_CAPTION_RATIO),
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
