import { MIN_CAPTION_RATIO, STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import { getEdgeCorner, getEdgeInset } from "@/lib/stamp-outline";
import type { StampEdge, StampFrame } from "../types/editor-state";

const MIN_WINDOW_HEIGHT = STAMP_HEIGHT / 2;
const MIN_WINDOW_CORNER = 4;

export type FrameWindow = { x: number; y: number; width: number; height: number };

function getSide(frame: StampFrame, edge: StampEdge) {
  return getEdgeInset(edge) + frame.thickness;
}

function getBottom(frame: StampFrame, edge: StampEdge) {
  if (frame.kind !== "caption") {
    return getSide(frame, edge);
  }

  const caption = getEdgeInset(edge) + frame.thickness * frame.captionRatio;

  return Math.min(caption, STAMP_HEIGHT - getSide(frame, edge) - MIN_WINDOW_HEIGHT);
}

export function getFrameWindow(frame: StampFrame, edge: StampEdge): FrameWindow {
  const side = getSide(frame, edge);

  return {
    x: side,
    y: side,
    width: STAMP_WIDTH - 2 * side,
    height: STAMP_HEIGHT - side - getBottom(frame, edge),
  };
}

export function getWindowCorner(frame: StampFrame, edge: StampEdge) {
  return Math.max(MIN_WINDOW_CORNER, getEdgeCorner(edge) - getSide(frame, edge));
}

export function getCaptionRatio(frame: StampFrame, edge: StampEdge, windowBottom: number) {
  const top = Math.max(windowBottom, getSide(frame, edge) + MIN_WINDOW_HEIGHT);
  const ratio = (STAMP_HEIGHT - top - getEdgeInset(edge)) / frame.thickness;

  return Math.max(ratio, MIN_CAPTION_RATIO);
}

export function getCaptionEdgeRange(frame: StampFrame, edge: StampEdge) {
  return {
    min: getSide(frame, edge) + MIN_WINDOW_HEIGHT,
    max: STAMP_HEIGHT - getEdgeInset(edge) - frame.thickness * MIN_CAPTION_RATIO,
  };
}

function getMaxCaptionRatio(frame: StampFrame, edge: StampEdge) {
  return getCaptionRatio(frame, edge, 0);
}

export function getCaptionHeight(frame: StampFrame, edge: StampEdge) {
  return frame.thickness * Math.min(frame.captionRatio, getMaxCaptionRatio(frame, edge));
}

export function getCaptionHeightRange(frame: StampFrame, edge: StampEdge) {
  return {
    min: Math.ceil(frame.thickness * MIN_CAPTION_RATIO),
    max: Math.floor(frame.thickness * getMaxCaptionRatio(frame, edge)),
  };
}

export function getContentTransform(frame: StampFrame | null, edge: StampEdge) {
  if (!frame || frame.kind === "line") {
    return { x: 0, y: 0, scale: 1 };
  }

  const window = getFrameWindow(frame, edge);
  const scale = Math.min(window.width / STAMP_WIDTH, window.height / STAMP_HEIGHT);

  return {
    x: window.x + (window.width - STAMP_WIDTH * scale) / 2,
    y: window.y + (window.height - STAMP_HEIGHT * scale) / 2,
    scale,
  };
}

export function getPictureCentre(frame: StampFrame | null, edge: StampEdge) {
  const content = getContentTransform(frame, edge);

  return {
    x: content.x + (STAMP_WIDTH / 2) * content.scale,
    y: content.y + (STAMP_HEIGHT / 2) * content.scale,
  };
}
