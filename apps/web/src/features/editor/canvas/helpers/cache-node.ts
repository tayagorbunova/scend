import { STAMP_EXPORT_SCALE, STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import type Konva from "konva";

export function cacheNode(node: Konva.Node) {
  const displayScale = node.getStage()?.scaleX() ?? 1;
  const size = node.getClientRect({ skipTransform: true });

  // Noise regrains every cached pixel on each slider step, so no node's cache outgrows the whole stamp's.
  const maxScale = Math.sqrt((STAMP_WIDTH * STAMP_HEIGHT) / (size.width * size.height));

  // Filters only apply to cached nodes, and the cache must stay sharp under the node's own scale and the 2× export.
  node.cache({
    pixelRatio:
      Math.max(window.devicePixelRatio * displayScale, STAMP_EXPORT_SCALE) *
      Math.min(node.scaleX(), maxScale),
  });
}
