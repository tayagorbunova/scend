import { STAMP_EXPORT_SCALE } from "@scend/contracts";
import type Konva from "konva";

export function cacheNode(node: Konva.Node) {
  const displayScale = node.getStage()?.scaleX() ?? 1;

  // Filters only apply to cached nodes, and the cache must be sharp enough for the 2× export.
  node.cache({
    pixelRatio: Math.max(window.devicePixelRatio * displayScale, STAMP_EXPORT_SCALE),
  });
}
