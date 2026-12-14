import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";

export let STAMP_NOTCH_RADIUS = 10;
const STAMP_NOTCH_SPACING = 30;
const DEFAULT_NOTCH_RADIUS = STAMP_NOTCH_RADIUS;
const STAMP_CORNER_TOOTH_LENGTH = 15;
const STAMP_CORNER_RADIUS = 6;
export let STAMP_EDGE_CORNER = STAMP_CORNER_RADIUS;

const NOTCH_ARC = `A ${DEFAULT_NOTCH_RADIUS} ${DEFAULT_NOTCH_RADIUS} 0 0 0`;
const CORNER_ARC = `A ${STAMP_CORNER_RADIUS} ${STAMP_CORNER_RADIUS} 0 0 1`;

function getNotchCenters(edgeLength: number) {
  const firstCenter = STAMP_CORNER_TOOTH_LENGTH + STAMP_NOTCH_RADIUS;
  const span = edgeLength - 2 * firstCenter;
  const gapCount = Math.round(span / STAMP_NOTCH_SPACING);
  const spacing = span / gapCount;

  return Array.from({ length: gapCount + 1 }, (_, index) => firstCenter + index * spacing);
}

function formatPoint(x: number, y: number) {
  return `${Number(x.toFixed(2))} ${Number(y.toFixed(2))}`;
}

function buildStampOutlinePath() {
  const columnCenters = getNotchCenters(STAMP_WIDTH);
  const rowCenters = getNotchCenters(STAMP_HEIGHT);
  const commands = [`M ${formatPoint(STAMP_CORNER_RADIUS, 0)}`];

  for (const x of columnCenters) {
    commands.push(
      `L ${formatPoint(x - STAMP_NOTCH_RADIUS, 0)}`,
      `${NOTCH_ARC} ${formatPoint(x + STAMP_NOTCH_RADIUS, 0)}`,
    );
  }

  commands.push(
    `L ${formatPoint(STAMP_WIDTH - STAMP_CORNER_RADIUS, 0)}`,
    `${CORNER_ARC} ${formatPoint(STAMP_WIDTH, STAMP_CORNER_RADIUS)}`,
  );

  for (const y of rowCenters) {
    commands.push(
      `L ${formatPoint(STAMP_WIDTH, y - STAMP_NOTCH_RADIUS)}`,
      `${NOTCH_ARC} ${formatPoint(STAMP_WIDTH, y + STAMP_NOTCH_RADIUS)}`,
    );
  }

  commands.push(
    `L ${formatPoint(STAMP_WIDTH, STAMP_HEIGHT - STAMP_CORNER_RADIUS)}`,
    `${CORNER_ARC} ${formatPoint(STAMP_WIDTH - STAMP_CORNER_RADIUS, STAMP_HEIGHT)}`,
  );

  for (const x of [...columnCenters].reverse()) {
    commands.push(
      `L ${formatPoint(x + STAMP_NOTCH_RADIUS, STAMP_HEIGHT)}`,
      `${NOTCH_ARC} ${formatPoint(x - STAMP_NOTCH_RADIUS, STAMP_HEIGHT)}`,
    );
  }

  commands.push(
    `L ${formatPoint(STAMP_CORNER_RADIUS, STAMP_HEIGHT)}`,
    `${CORNER_ARC} ${formatPoint(0, STAMP_HEIGHT - STAMP_CORNER_RADIUS)}`,
  );

  for (const y of [...rowCenters].reverse()) {
    commands.push(
      `L ${formatPoint(0, y + STAMP_NOTCH_RADIUS)}`,
      `${NOTCH_ARC} ${formatPoint(0, y - STAMP_NOTCH_RADIUS)}`,
    );
  }

  commands.push(
    `L ${formatPoint(0, STAMP_CORNER_RADIUS)}`,
    `${CORNER_ARC} ${formatPoint(STAMP_CORNER_RADIUS, 0)}`,
    "Z",
  );

  return commands.join(" ");
}

export const STAMP_OUTLINE_PATH = buildStampOutlinePath();

export function setEdgeGeometry(inset: number, corner: number) {
  STAMP_NOTCH_RADIUS = inset;
  STAMP_EDGE_CORNER = corner;
}
