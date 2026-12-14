import { STAMP_HEIGHT, STAMP_WIDTH, type StampDesign } from "@scend/contracts";

type StampEdge = StampDesign["edge"];

export const DEFAULT_STAMP_EDGE: StampEdge = { kind: "perforated", size: 10 };

const PERFORATED_CORNER_RADIUS = 6;
const NOTCH_SPACING_PER_RADIUS = 3;
const CORNER_TOOTH_PER_RADIUS = 1.5;
const WAVE_LENGTH_PER_DEPTH = 34 / 7;
const WAVE_CORNER_PER_LENGTH = 0.5;
const WAVE_SAMPLE_STEP = 2;

const outlinePaths = new Map<string, string>();

function formatPoint(x: number, y: number) {
  return `${Number(x.toFixed(2))} ${Number(y.toFixed(2))}`;
}

function getNotchCenters(edgeLength: number, radius: number) {
  const firstCenter = radius * CORNER_TOOTH_PER_RADIUS + radius;
  const span = edgeLength - 2 * firstCenter;
  const gapCount = Math.round(span / (radius * NOTCH_SPACING_PER_RADIUS));
  const spacing = span / gapCount;

  return Array.from({ length: gapCount + 1 }, (_, index) => firstCenter + index * spacing);
}

function buildPerforatedPath(radius: number) {
  const notchArc = `A ${radius} ${radius} 0 0 0`;
  const cornerArc = `A ${PERFORATED_CORNER_RADIUS} ${PERFORATED_CORNER_RADIUS} 0 0 1`;
  const columnCenters = getNotchCenters(STAMP_WIDTH, radius);
  const rowCenters = getNotchCenters(STAMP_HEIGHT, radius);
  const commands = [`M ${formatPoint(PERFORATED_CORNER_RADIUS, 0)}`];

  for (const x of columnCenters) {
    commands.push(`L ${formatPoint(x - radius, 0)}`, `${notchArc} ${formatPoint(x + radius, 0)}`);
  }

  commands.push(
    `L ${formatPoint(STAMP_WIDTH - PERFORATED_CORNER_RADIUS, 0)}`,
    `${cornerArc} ${formatPoint(STAMP_WIDTH, PERFORATED_CORNER_RADIUS)}`,
  );

  for (const y of rowCenters) {
    commands.push(
      `L ${formatPoint(STAMP_WIDTH, y - radius)}`,
      `${notchArc} ${formatPoint(STAMP_WIDTH, y + radius)}`,
    );
  }

  commands.push(
    `L ${formatPoint(STAMP_WIDTH, STAMP_HEIGHT - PERFORATED_CORNER_RADIUS)}`,
    `${cornerArc} ${formatPoint(STAMP_WIDTH - PERFORATED_CORNER_RADIUS, STAMP_HEIGHT)}`,
  );

  for (const x of columnCenters.toReversed()) {
    commands.push(
      `L ${formatPoint(x + radius, STAMP_HEIGHT)}`,
      `${notchArc} ${formatPoint(x - radius, STAMP_HEIGHT)}`,
    );
  }

  commands.push(
    `L ${formatPoint(PERFORATED_CORNER_RADIUS, STAMP_HEIGHT)}`,
    `${cornerArc} ${formatPoint(0, STAMP_HEIGHT - PERFORATED_CORNER_RADIUS)}`,
  );

  for (const y of rowCenters.toReversed()) {
    commands.push(`L ${formatPoint(0, y + radius)}`, `${notchArc} ${formatPoint(0, y - radius)}`);
  }

  commands.push(
    `L ${formatPoint(0, PERFORATED_CORNER_RADIUS)}`,
    `${cornerArc} ${formatPoint(PERFORATED_CORNER_RADIUS, 0)}`,
    "Z",
  );

  return commands.join(" ");
}

function buildPlainPath(radius: number) {
  const cornerArc = `A ${radius} ${radius} 0 0 1`;

  return [
    `M ${formatPoint(radius, 0)}`,
    `L ${formatPoint(STAMP_WIDTH - radius, 0)}`,
    `${cornerArc} ${formatPoint(STAMP_WIDTH, radius)}`,
    `L ${formatPoint(STAMP_WIDTH, STAMP_HEIGHT - radius)}`,
    `${cornerArc} ${formatPoint(STAMP_WIDTH - radius, STAMP_HEIGHT)}`,
    `L ${formatPoint(radius, STAMP_HEIGHT)}`,
    `${cornerArc} ${formatPoint(0, STAMP_HEIGHT - radius)}`,
    `L ${formatPoint(0, radius)}`,
    `${cornerArc} ${formatPoint(radius, 0)}`,
    "Z",
  ].join(" ");
}

function getWaveCorner(depth: number) {
  return depth * WAVE_LENGTH_PER_DEPTH * WAVE_CORNER_PER_LENGTH;
}

type Point = { x: number; y: number };

function buildWavySide(from: Point, to: Point, depth: number) {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const waveCount = Math.max(1, Math.round(length / (depth * WAVE_LENGTH_PER_DEPTH)));
  const stepCount = Math.round(length / WAVE_SAMPLE_STEP);
  const inward = { x: -(to.y - from.y) / length, y: (to.x - from.x) / length };

  return Array.from({ length: stepCount }, (_, index) => {
    const progress = (index + 1) / stepCount;
    const offset = (depth * (1 - Math.cos(2 * Math.PI * waveCount * progress))) / 2;
    const x = from.x + (to.x - from.x) * progress + inward.x * offset;
    const y = from.y + (to.y - from.y) * progress + inward.y * offset;

    return `L ${formatPoint(x, y)}`;
  });
}

function buildWavyPath(depth: number) {
  const corner = getWaveCorner(depth);
  const cornerArc = `A ${corner} ${corner} 0 0 1`;
  const top = { x: corner, y: 0 };
  const right = { x: STAMP_WIDTH, y: corner };
  const bottom = { x: STAMP_WIDTH - corner, y: STAMP_HEIGHT };
  const left = { x: 0, y: STAMP_HEIGHT - corner };
  const sides = [
    { from: top, to: { x: STAMP_WIDTH - corner, y: 0 }, cornerEnd: right },
    { from: right, to: { x: STAMP_WIDTH, y: STAMP_HEIGHT - corner }, cornerEnd: bottom },
    { from: bottom, to: { x: corner, y: STAMP_HEIGHT }, cornerEnd: left },
    { from: left, to: { x: 0, y: corner }, cornerEnd: top },
  ];
  const commands = [`M ${formatPoint(top.x, top.y)}`];

  for (const side of sides) {
    commands.push(
      ...buildWavySide(side.from, side.to, depth),
      `${cornerArc} ${formatPoint(side.cornerEnd.x, side.cornerEnd.y)}`,
    );
  }

  commands.push("Z");

  return commands.join(" ");
}

function buildOutlinePath(edge: StampEdge) {
  switch (edge.kind) {
    case "perforated":
      return buildPerforatedPath(edge.size);
    case "plain":
      return buildPlainPath(edge.size);
    case "wavy":
      return buildWavyPath(edge.size);
  }
}

export function getStampOutlinePath(edge: StampEdge) {
  const key = `${edge.kind}:${edge.size}`;
  let path = outlinePaths.get(key);

  if (path === undefined) {
    path = buildOutlinePath(edge);
    outlinePaths.set(key, path);
  }

  return path;
}

export function getEdgeInset(edge: StampEdge) {
  return edge.kind === "plain" ? 0 : edge.size;
}

export function getEdgeCorner(edge: StampEdge) {
  switch (edge.kind) {
    case "perforated":
      return PERFORATED_CORNER_RADIUS;
    case "plain":
      return edge.size;
    case "wavy":
      return getWaveCorner(edge.size);
  }
}
