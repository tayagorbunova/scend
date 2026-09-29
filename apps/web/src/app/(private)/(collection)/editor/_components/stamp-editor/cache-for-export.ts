import type Konva from "konva";
import { STAMP_EXPORT_SCALE } from "@scend/contracts";

export function cacheForExport(node: Konva.Node) {
  const displayScale = node.getStage()?.scaleX() ?? 1;

  node.cache({
    pixelRatio: Math.max(window.devicePixelRatio * displayScale, STAMP_EXPORT_SCALE),
  });
}
