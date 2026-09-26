import type Konva from "konva";
import { STAMP_EXPORT_SCALE } from "@scend/contracts";

export function cacheForExport(node: Konva.Node) {
  node.cache({ pixelRatio: Math.max(window.devicePixelRatio, STAMP_EXPORT_SCALE) });
}
