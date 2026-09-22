import Konva from "konva";
import { EDITOR_HEIGHT, EDITOR_WIDTH } from "./constants";

const STAMP_NOTCH_RADIUS = 5;
const STAMP_NOTCH_SPACING = 15;
const STAMP_CORNER_TO_NOTCH_CENTER = 15;

/**
 * Builds a closed stamp outline by walking clockwise around all four edges,
 * alternating straight segments (lineTo) with inward semicircular notches (arc).
 * Constants define the stamp size, notch radius, spacing, and corner offset.
 * This function does not paint anything. When passed to Group.clipFunc, Konva
 * uses the outline to hide group content outside it.
 */

export function drawStampOutline(context: Konva.Context) {
  context.beginPath();
  context.moveTo(0, 0);

  for (
    let x = STAMP_CORNER_TO_NOTCH_CENTER;
    x <= EDITOR_WIDTH - STAMP_CORNER_TO_NOTCH_CENTER;
    x += STAMP_NOTCH_SPACING
  ) {
    context.lineTo(x - STAMP_NOTCH_RADIUS, 0);
    context.arc(x, 0, STAMP_NOTCH_RADIUS, Math.PI, 0, true);
  }

  context.lineTo(EDITOR_WIDTH, 0);

  for (
    let y = STAMP_CORNER_TO_NOTCH_CENTER;
    y <= EDITOR_HEIGHT - STAMP_CORNER_TO_NOTCH_CENTER;
    y += STAMP_NOTCH_SPACING
  ) {
    context.lineTo(EDITOR_WIDTH, y - STAMP_NOTCH_RADIUS);
    context.arc(EDITOR_WIDTH, y, STAMP_NOTCH_RADIUS, -Math.PI / 2, Math.PI / 2, true);
  }

  context.lineTo(EDITOR_WIDTH, EDITOR_HEIGHT);

  for (
    let x = EDITOR_WIDTH - STAMP_CORNER_TO_NOTCH_CENTER;
    x >= STAMP_CORNER_TO_NOTCH_CENTER;
    x -= STAMP_NOTCH_SPACING
  ) {
    context.lineTo(x + STAMP_NOTCH_RADIUS, EDITOR_HEIGHT);
    context.arc(x, EDITOR_HEIGHT, STAMP_NOTCH_RADIUS, 0, -Math.PI, true);
  }

  context.lineTo(0, EDITOR_HEIGHT);

  for (
    let y = EDITOR_HEIGHT - STAMP_CORNER_TO_NOTCH_CENTER;
    y >= STAMP_CORNER_TO_NOTCH_CENTER;
    y -= STAMP_NOTCH_SPACING
  ) {
    context.lineTo(0, y + STAMP_NOTCH_RADIUS);
    context.arc(0, y, STAMP_NOTCH_RADIUS, Math.PI / 2, -Math.PI / 2, true);
  }

  context.closePath();
}
