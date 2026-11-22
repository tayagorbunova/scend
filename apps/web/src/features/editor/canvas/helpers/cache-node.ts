import { STAMP_EXPORT_SCALE, STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import type Konva from "konva";

export function cacheNode(node: Konva.Node) {
  const displayScale = node.getStage()?.scaleX() ?? 1;
  const size = node.getClientRect({ skipTransform: true });

  const maxScale = Math.sqrt((STAMP_WIDTH * STAMP_HEIGHT) / (size.width * size.height));

  node.cache({
    pixelRatio:
      Math.max(window.devicePixelRatio * displayScale, STAMP_EXPORT_SCALE) *
      Math.min(node.scaleX(), maxScale),
  });
}
