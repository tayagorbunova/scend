import Konva from "konva";
import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";

const STAMP_NOTCH_RADIUS = 10;
const STAMP_NOTCH_SPACING = 30;
const STAMP_CORNER_TOOTH_LENGTH = 15;
const STAMP_CORNER_RADIUS = 6;

function getNotchCenters(edgeLength: number) {
  const firstCenter = STAMP_CORNER_TOOTH_LENGTH + STAMP_NOTCH_RADIUS;
  const span = edgeLength - 2 * firstCenter;
  const gapCount = Math.round(span / STAMP_NOTCH_SPACING);
  const spacing = span / gapCount;

  return Array.from({ length: gapCount + 1 }, (_, index) => firstCenter + index * spacing);
}

/**
 * Builds a closed stamp outline by walking clockwise around all four edges,
 * alternating straight segments (lineTo) with inward semicircular notches (arc).
 * Each corner is a rounded tooth, and notches are spread evenly between the corner teeth.
 * This function does not paint anything. When passed to Group.clipFunc, Konva
 * uses the outline to hide group content outside it.
 */

export function drawStampOutline(context: Konva.Context) {
  const columnCenters = getNotchCenters(STAMP_WIDTH);
  const rowCenters = getNotchCenters(STAMP_HEIGHT);

  context.beginPath();
  context.moveTo(STAMP_CORNER_RADIUS, 0);

  for (const x of columnCenters) {
    context.lineTo(x - STAMP_NOTCH_RADIUS, 0);
    context.arc(x, 0, STAMP_NOTCH_RADIUS, Math.PI, 0, true);
  }

  context.arcTo(STAMP_WIDTH, 0, STAMP_WIDTH, STAMP_HEIGHT, STAMP_CORNER_RADIUS);

  for (const y of rowCenters) {
    context.lineTo(STAMP_WIDTH, y - STAMP_NOTCH_RADIUS);
    context.arc(STAMP_WIDTH, y, STAMP_NOTCH_RADIUS, -Math.PI / 2, Math.PI / 2, true);
  }

  context.arcTo(STAMP_WIDTH, STAMP_HEIGHT, 0, STAMP_HEIGHT, STAMP_CORNER_RADIUS);

  for (let index = columnCenters.length - 1; index >= 0; index--) {
    const x = columnCenters[index];

    context.lineTo(x + STAMP_NOTCH_RADIUS, STAMP_HEIGHT);
    context.arc(x, STAMP_HEIGHT, STAMP_NOTCH_RADIUS, 0, -Math.PI, true);
  }

  context.arcTo(0, STAMP_HEIGHT, 0, 0, STAMP_CORNER_RADIUS);

  for (let index = rowCenters.length - 1; index >= 0; index--) {
    const y = rowCenters[index];

    context.lineTo(0, y + STAMP_NOTCH_RADIUS);
    context.arc(0, y, STAMP_NOTCH_RADIUS, Math.PI / 2, -Math.PI / 2, true);
  }

  context.arcTo(0, 0, STAMP_WIDTH, 0, STAMP_CORNER_RADIUS);
  context.closePath();
}
