import Konva from "konva";
import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";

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
    x <= STAMP_WIDTH - STAMP_CORNER_TO_NOTCH_CENTER;
    x += STAMP_NOTCH_SPACING
  ) {
    context.lineTo(x - STAMP_NOTCH_RADIUS, 0);
    context.arc(x, 0, STAMP_NOTCH_RADIUS, Math.PI, 0, true);
  }

  context.lineTo(STAMP_WIDTH, 0);

  for (
    let y = STAMP_CORNER_TO_NOTCH_CENTER;
    y <= STAMP_HEIGHT - STAMP_CORNER_TO_NOTCH_CENTER;
    y += STAMP_NOTCH_SPACING
  ) {
    context.lineTo(STAMP_WIDTH, y - STAMP_NOTCH_RADIUS);
    context.arc(STAMP_WIDTH, y, STAMP_NOTCH_RADIUS, -Math.PI / 2, Math.PI / 2, true);
  }

  context.lineTo(STAMP_WIDTH, STAMP_HEIGHT);

  for (
    let x = STAMP_WIDTH - STAMP_CORNER_TO_NOTCH_CENTER;
    x >= STAMP_CORNER_TO_NOTCH_CENTER;
    x -= STAMP_NOTCH_SPACING
  ) {
    context.lineTo(x + STAMP_NOTCH_RADIUS, STAMP_HEIGHT);
    context.arc(x, STAMP_HEIGHT, STAMP_NOTCH_RADIUS, 0, -Math.PI, true);
  }

  context.lineTo(0, STAMP_HEIGHT);

  for (
    let y = STAMP_HEIGHT - STAMP_CORNER_TO_NOTCH_CENTER;
    y >= STAMP_CORNER_TO_NOTCH_CENTER;
    y -= STAMP_NOTCH_SPACING
  ) {
    context.lineTo(0, y + STAMP_NOTCH_RADIUS);
    context.arc(0, y, STAMP_NOTCH_RADIUS, Math.PI / 2, -Math.PI / 2, true);
  }

  context.closePath();
}
