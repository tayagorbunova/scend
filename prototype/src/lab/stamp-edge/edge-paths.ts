import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import type { Values } from "../types";

export type Edge = { path: string; inset: number };

type Side = { index: number; length: number; start: number };

const CORNER_TOOTH = 15;
const CORNER_RADIUS = 6;
const PERIMETER = 2 * (STAMP_WIDTH + STAMP_HEIGHT);

const SIDES = [
  [0, 0, STAMP_WIDTH, 0],
  [STAMP_WIDTH, 0, STAMP_WIDTH, STAMP_HEIGHT],
  [STAMP_WIDTH, STAMP_HEIGHT, 0, STAMP_HEIGHT],
  [0, STAMP_HEIGHT, 0, 0],
] as const;

function point(x: number, y: number) {
  return `${Number(x.toFixed(2))} ${Number(y.toFixed(2))}`;
}

function holeCenters(length: number, radius: number, spacing: number) {
  const first = CORNER_TOOTH + radius;
  const span = length - 2 * first;
  const gaps = Math.max(1, Math.round(span / spacing));

  return Array.from({ length: gaps + 1 }, (_, index) => first + (index * span) / gaps);
}

function perforated(radius: number, requestedSpacing: number) {
  const spacing = Math.max(requestedSpacing, 2 * radius + 4);
  const notch = `A ${radius} ${radius} 0 0 0`;
  const corner = `A ${CORNER_RADIUS} ${CORNER_RADIUS} 0 0 1`;
  const columns = holeCenters(STAMP_WIDTH, radius, spacing);
  const rows = holeCenters(STAMP_HEIGHT, radius, spacing);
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

function plain(radius: number) {
  const r = Math.min(radius, STAMP_WIDTH / 2);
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

function inwardNormal([x1, y1, x2, y2]: (typeof SIDES)[number]) {
  const length = Math.hypot(x2 - x1, y2 - y1);

  return { x: -(y2 - y1) / length, y: (x2 - x1) / length };
}

function traceInward(
  step: number,
  cornerClearance: number,
  depthAt: (along: number, side: Side) => number,
) {
  const points: string[] = [];
  let start = 0;

  SIDES.forEach((side, index) => {
    const [x1, y1, x2, y2] = side;
    const length = Math.hypot(x2 - x1, y2 - y1);
    const count = Math.round(length / step);
    const normal = inwardNormal(side);
    const previous = inwardNormal(SIDES[(index + SIDES.length - 1) % SIDES.length]!);
    const cornerDepth = depthAt(0, { index, length, start });

    points.push(
      point(
        x1 + (normal.x + previous.x) * cornerDepth,
        y1 + (normal.y + previous.y) * cornerDepth,
      ),
    );

    for (let i = 1; i < count; i++) {
      const along = (i / count) * length;

      if (along < cornerClearance || along > length - cornerClearance) {
        continue;
      }

      const depth = depthAt(along, { index, length, start });

      points.push(
        point(x1 + (x2 - x1) * (along / length) + normal.x * depth, y1 + (y2 - y1) * (along / length) + normal.y * depth),
      );
    }

    start += length;
  });

  return `M ${points.join(" L ")} Z`;
}

function wavy(depth: number, waveLength: number) {
  return traceInward(2, 0, (along, side) => {
    const waves = Math.max(1, Math.round(side.length / waveLength));

    return (depth * (1 - Math.cos((2 * Math.PI * waves * along) / side.length))) / 2;
  });
}

function seededRandom(seed: number) {
  let state = seed * 2654435761;

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function loopNoise(period: number, random: () => number) {
  const count = Math.max(3, Math.round(PERIMETER / period));
  const knots = Array.from({ length: count }, random);

  return (position: number) => {
    const scaled = (position / PERIMETER) * count;
    const index = Math.floor(scaled);
    const blend = (1 - Math.cos((scaled - index) * Math.PI)) / 2;

    return knots[index % count]! * (1 - blend) + knots[(index + 1) % count]! * blend;
  };
}

function deckle(roughness: number, grain: number, variation: number) {
  const random = seededRandom(variation);
  const swell = loopNoise(grain * 3, random);
  const tear = loopNoise(grain, random);
  const fibre = loopNoise(grain / 3, random);

  return traceInward(1.5, roughness, (along, side) => {
    const position = side.start + along;

    return roughness * (0.55 * swell(position) + 0.3 * tear(position) + 0.15 * fibre(position));
  });
}

export function buildEdge(kind: string, values: Values): Edge {
  const value = (name: string) => Number(values[name]);

  if (kind === "plain") {
    return { path: plain(value("cornerRadius")), inset: 0 };
  }

  if (kind === "wavy") {
    return { path: wavy(value("depth"), value("waveLength")), inset: value("depth") };
  }

  if (kind === "deckle") {
    return {
      path: deckle(value("roughness"), value("grain"), value("variation")),
      inset: value("roughness"),
    };
  }

  return { path: perforated(value("holeSize"), value("spacing")), inset: value("holeSize") };
}
