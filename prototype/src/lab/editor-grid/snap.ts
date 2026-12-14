import type Konva from "konva";
import type { Values } from "../types";
import { getSnapLines, getVisibleBox, xLines, yLines, type SnapLine } from "./alignment";

export type SnapLock = { x: SnapLine | null; y: SnapLine | null };

type Axis = keyof SnapLock;

function nearest(boxLines: number[], targets: SnapLine[]) {
  let best: { line: SnapLine; offset: number } | null = null;

  for (const line of targets) {
    const offset = line.at - boxLines[line.index]!;

    if (!best || Math.abs(offset) < Math.abs(best.offset)) {
      best = { line, offset };
    }
  }

  return best;
}

function lightTouch(boxLines: number[], targets: SnapLine[], values: Values, scale: number) {
  const best = nearest(boxLines, targets);

  return best && Math.abs(best.offset) <= Number(values.radius) / scale ? best.offset : 0;
}

function magnet(boxLines: number[], targets: SnapLine[], values: Values, scale: number) {
  const best = nearest(boxLines, targets);
  const reach = Number(values.reach) / scale;
  const hold = Number(values.hold) / scale;

  if (!best || Math.abs(best.offset) >= reach) {
    return 0;
  }

  if (Math.abs(best.offset) <= hold) {
    return best.offset;
  }

  return (best.offset * (reach - Math.abs(best.offset))) / (reach - hold);
}

function detent(boxLines: number[], targets: SnapLine[], values: Values, scale: number, lock: SnapLock, axis: Axis) {
  const locked = lock[axis];

  if (locked) {
    const offset = locked.at - boxLines[locked.index]!;

    if (Math.abs(offset) <= Number(values.release) / scale) {
      return offset;
    }

    lock[axis] = null;
  }

  const best = nearest(boxLines, targets);

  if (best && Math.abs(best.offset) <= Number(values.catch) / scale) {
    lock[axis] = best.line;
    return best.offset;
  }

  return 0;
}

function offsetFor(version: string, boxLines: number[], targets: SnapLine[], values: Values, scale: number, lock: SnapLock, axis: Axis) {
  if (version === "magnet") {
    return magnet(boxLines, targets, values, scale);
  }

  if (version === "detent") {
    return detent(boxLines, targets, values, scale, lock, axis);
  }

  return lightTouch(boxLines, targets, values, scale);
}

export function snapNode(node: Konva.Node, stamp: Konva.Node, version: string, values: Values, lock: SnapLock) {
  const scale = node.getStage()?.scaleX() ?? 1;
  const box = getVisibleBox(node, stamp);
  const lines = getSnapLines(node, stamp, { withItems: values.snapTo === "Centre and items" });
  const dx = offsetFor(version, xLines(box), lines.x, values, scale, lock, "x");
  const dy = offsetFor(version, yLines(box), lines.y, values, scale, lock, "y");
  const position = node.absolutePosition();

  node.absolutePosition({ x: position.x + dx * scale, y: position.y + dy * scale });
}
