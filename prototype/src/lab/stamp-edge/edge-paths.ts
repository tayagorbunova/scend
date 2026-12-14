import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import type { EdgeKind } from "./edge-types";

export type Edge = { path: string; inset: number; corner: number };

const CORNER_RADIUS = 6;
const NOTCH_SPACING_PER_RADIUS = 3;
const CORNER_TOOTH_PER_RADIUS = 1.5;
const WAVE_LENGTH_PER_DEPTH = 34 / 7;
const WAVE_CORNER_PER_LENGTH = 0.5;
const WAVE_SAMPLE_STEP = 2;

function point(x: number, y: number) {
  return `${Number(x.toFixed(2))} ${Number(y.toFixed(2))}`;
}

function notchCenters(length: number, radius: number, spacing: number, tooth: number) {
  const first = tooth + radius;
  const span = length - 2 * first;
  const gaps = Math.max(1, Math.round(span / spacing));

  return Array.from({ length: gaps + 1 }, (_, index) => first + (index * span) / gaps);
}

function perforated(radius: number) {
  const spacing = radius * NOTCH_SPACING_PER_RADIUS;
  const tooth = radius * CORNER_TOOTH_PER_RADIUS;
  const notch = `A ${radius} ${radius} 0 0 0`;
  const corner = `A ${CORNER_RADIUS} ${CORNER_RADIUS} 0 0 1`;
  const columns = notchCenters(STAMP_WIDTH, radius, spacing, tooth);
  const rows = notchCenters(STAMP_HEIGHT, radius, spacing, tooth);
  const commands = [`M ${point(CORNER_RADIUS, 0)}`];

  for (const x of columns) {
    commands.push(`L ${point(x - radius, 0)}`, `${notch} ${point(x + radius, 0)}`);
  }

  commands.push(`L ${point(STAMP_WIDTH - CORNER_RADIUS, 0)}`, `${corner} ${point(STAMP_WIDTH, CORNER_RADIUS)}`);

  for (const y of rows) {
    commands.push(`L ${point(STAMP_WIDTH, y - radius)}`, `${notch} ${point(STAMP_WIDTH, y + radius)}`);
  }

  commands.push(
    `L ${point(STAMP_WIDTH, STAMP_HEIGHT - CORNER_RADIUS)}`,
    `${corner} ${point(STAMP_WIDTH - CORNER_RADIUS, STAMP_HEIGHT)}`,
  );

  for (const x of [...columns].reverse()) {
    commands.push(`L ${point(x + radius, STAMP_HEIGHT)}`, `${notch} ${point(x - radius, STAMP_HEIGHT)}`);
  }

  commands.push(`L ${point(CORNER_RADIUS, STAMP_HEIGHT)}`, `${corner} ${point(0, STAMP_HEIGHT - CORNER_RADIUS)}`);

  for (const y of [...rows].reverse()) {
    commands.push(`L ${point(0, y + radius)}`, `${notch} ${point(0, y - radius)}`);
  }

  commands.push(`L ${point(0, CORNER_RADIUS)}`, `${corner} ${point(CORNER_RADIUS, 0)}`, "Z");

  return commands.join(" ");
}

function waveCorner(depth: number) {
  return depth * WAVE_LENGTH_PER_DEPTH * WAVE_CORNER_PER_LENGTH;
}

function plain(r: number) {
  const corner = `A ${r} ${r} 0 0 1`;

  return [
    `M ${point(r, 0)}`,
    `L ${point(STAMP_WIDTH - r, 0)}`,
    `${corner} ${point(STAMP_WIDTH, r)}`,
    `L ${point(STAMP_WIDTH, STAMP_HEIGHT - r)}`,
    `${corner} ${point(STAMP_WIDTH - r, STAMP_HEIGHT)}`,
    `L ${point(r, STAMP_HEIGHT)}`,
    `${corner} ${point(0, STAMP_HEIGHT - r)}`,
    `L ${point(0, r)}`,
    `${corner} ${point(r, 0)}`,
    "Z",
  ].join(" ");
}

function wavy(depth: number) {
  const waveLength = depth * WAVE_LENGTH_PER_DEPTH;
  const radius = waveCorner(depth);
  const corner = `A ${radius} ${radius} 0 0 1`;
  const sides = [
    { from: [radius, 0], to: [STAMP_WIDTH - radius, 0], arcTo: [STAMP_WIDTH, radius] },
    { from: [STAMP_WIDTH, radius], to: [STAMP_WIDTH, STAMP_HEIGHT - radius], arcTo: [STAMP_WIDTH - radius, STAMP_HEIGHT] },
    { from: [STAMP_WIDTH - radius, STAMP_HEIGHT], to: [radius, STAMP_HEIGHT], arcTo: [0, STAMP_HEIGHT - radius] },
    { from: [0, STAMP_HEIGHT - radius], to: [0, radius], arcTo: [radius, 0] },
  ] as const;
  const commands = [`M ${point(radius, 0)}`];

  for (const { from, to, arcTo } of sides) {
    const [x1, y1] = from;
    const [x2, y2] = to;
    const length = Math.hypot(x2 - x1, y2 - y1);
    const waves = Math.max(1, Math.round(length / waveLength));
    const steps = Math.round(length / WAVE_SAMPLE_STEP);
    const normalX = -(y2 - y1) / length;
    const normalY = (x2 - x1) / length;

    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const offset = (depth * (1 - Math.cos(2 * Math.PI * waves * t))) / 2;

      commands.push(`L ${point(x1 + (x2 - x1) * t + normalX * offset, y1 + (y2 - y1) * t + normalY * offset)}`);
    }

    commands.push(`${corner} ${point(arcTo[0], arcTo[1])}`);
  }

  commands.push("Z");

  return commands.join(" ");
}

export function buildEdge(kind: EdgeKind, size: number): Edge {
  if (kind === "plain") {
    const radius = Math.min(size, STAMP_WIDTH / 2);

    return { path: plain(radius), inset: 0, corner: radius };
  }

  if (kind === "wavy") {
    return { path: wavy(size), inset: size, corner: waveCorner(size) };
  }

  return { path: perforated(size), inset: size, corner: CORNER_RADIUS };
}
