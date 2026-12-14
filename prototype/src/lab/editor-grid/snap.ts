import type Konva from "konva";
import type { Values } from "../types";
import { getSnapLines, getVisibleBox, xLines, yLines, type Centre, type SnapLine } from "./alignment";

function snapOffset(boxLines: number[], targets: SnapLine[], radius: number) {
  let best: number | null = null;

  for (const line of targets) {
    const offset = line.at - boxLines[line.index]!;

    if (Math.abs(offset) <= radius && (best === null || Math.abs(offset) < Math.abs(best))) {
      best = offset;
    }
  }

  return best ?? 0;
}

export function snapNode(node: Konva.Node, stamp: Konva.Node, centre: Centre, values: Values) {
  const scale = node.getStage()?.scaleX() ?? 1;
  const radius = Number(values.radius) / scale;
  const box = getVisibleBox(node, stamp);
  const lines = getSnapLines(node, stamp, { withItems: values.snapTo === "Centre and items", centre });
  const dx = snapOffset(xLines(box), lines.x, radius);
  const dy = snapOffset(yLines(box), lines.y, radius);
  const position = node.absolutePosition();

  node.absolutePosition({ x: position.x + dx * scale, y: position.y + dy * scale });
}
