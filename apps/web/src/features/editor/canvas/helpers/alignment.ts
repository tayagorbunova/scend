type Point = { x: number; y: number };
type Axis = "x" | "y";

export type Box = { left: number; top: number; right: number; bottom: number };

export type ItemBox = { nodeId: string; box: Box };

type Match = { axis: Axis; at: number; from: number; to: number; nodeId: string };

export type Alignment = { isCentredX: boolean; isCentredY: boolean; matches: Match[] };

const SNAP_DISTANCE = 4;
const LINE_KINDS = ["start", "middle", "end"] as const;

function getCrossAxis(axis: Axis): Axis {
  return axis === "x" ? "y" : "x";
}

function getLines(box: Box, axis: Axis) {
  const start = axis === "x" ? box.left : box.top;
  const end = axis === "x" ? box.right : box.bottom;

  return { start, middle: (start + end) / 2, end };
}

function getLineOffsets(box: Box, other: Box, axis: Axis) {
  const lines = getLines(box, axis);
  const otherLines = getLines(other, axis);

  return LINE_KINDS.map((kind) => ({
    at: otherLines[kind],
    offset: otherLines[kind] - lines[kind],
  }));
}

function getAxisSnap(axis: Axis, box: Box, others: ItemBox[], centre: number, radius: number) {
  const offsets = [
    centre - getLines(box, axis).middle,
    ...others.flatMap((other) => getLineOffsets(box, other.box, axis).map((line) => line.offset)),
  ];
  const [nearest = 0] = offsets
    .filter((offset) => Math.abs(offset) <= radius)
    .sort((first, second) => Math.abs(first) - Math.abs(second));

  return nearest;
}

export function getSnapShift(box: Box, others: ItemBox[], centre: Point, canvasScale: number) {
  const radius = SNAP_DISTANCE / canvasScale;

  return {
    x: getAxisSnap("x", box, others, centre.x, radius),
    y: getAxisSnap("y", box, others, centre.y, radius),
  };
}

function findMatch(axis: Axis, box: Box, other: ItemBox, tolerance: number): Match[] {
  const line = getLineOffsets(box, other.box, axis).find(
    (candidate) => Math.abs(candidate.offset) <= tolerance,
  );

  if (!line) {
    return [];
  }

  const span = getLines(box, getCrossAxis(axis));
  const otherSpan = getLines(other.box, getCrossAxis(axis));

  return [
    {
      axis,
      at: line.at,
      from: Math.min(span.start, otherSpan.start),
      to: Math.max(span.end, otherSpan.end),
      nodeId: other.nodeId,
    },
  ];
}

function isCentred(axis: Axis, box: Box, centre: number, tolerance: number) {
  return Math.abs(centre - getLines(box, axis).middle) <= tolerance;
}

export function findAlignment(
  box: Box,
  others: ItemBox[],
  centre: Point,
  tolerance: number,
): Alignment {
  return {
    isCentredX: isCentred("x", box, centre.x, tolerance),
    isCentredY: isCentred("y", box, centre.y, tolerance),
    matches: others.flatMap((other) => [
      ...findMatch("x", box, other, tolerance),
      ...findMatch("y", box, other, tolerance),
    ]),
  };
}

export function hasAlignment(alignment: Alignment) {
  return alignment.isCentredX || alignment.isCentredY || alignment.matches.length > 0;
}
