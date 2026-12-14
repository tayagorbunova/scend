import Konva from "konva";
import type { Box } from "../../helpers/alignment";
import { getBottleBounds } from "./bottle-bounds";

function getVisibleRect(node: Konva.Node) {
  if (node instanceof Konva.Text) {
    const padding = node.padding();

    return {
      x: padding,
      y: padding,
      width: node.getTextWidth(),
      height: node.height() - padding * 2,
    };
  }

  const image = node instanceof Konva.Image ? node.image() : undefined;

  if (image instanceof HTMLImageElement) {
    const bounds = getBottleBounds(image);

    return {
      x: bounds.left * node.width(),
      y: bounds.top * node.height(),
      width: (bounds.right - bounds.left) * node.width(),
      height: (bounds.bottom - bounds.top) * node.height(),
    };
  }

  return { x: 0, y: 0, width: node.width(), height: node.height() };
}

export function getVisibleBox(node: Konva.Node, stamp: Konva.Node): Box {
  const rect = getVisibleRect(node);
  const transform = node.getAbsoluteTransform(stamp);
  const corners = [
    transform.point({ x: rect.x, y: rect.y }),
    transform.point({ x: rect.x + rect.width, y: rect.y }),
    transform.point({ x: rect.x, y: rect.y + rect.height }),
    transform.point({ x: rect.x + rect.width, y: rect.y + rect.height }),
  ];
  const xs = corners.map((corner) => corner.x);
  const ys = corners.map((corner) => corner.y);

  return {
    left: Math.min(...xs),
    top: Math.min(...ys),
    right: Math.max(...xs),
    bottom: Math.max(...ys),
  };
}
