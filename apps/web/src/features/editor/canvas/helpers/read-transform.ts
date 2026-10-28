import type Konva from "konva";
import type { ElementTransform } from "../../types/element-transform";

export function readTransform(node: Konva.Node): ElementTransform {
  return { x: node.x(), y: node.y(), rotation: node.rotation(), scale: node.scaleX() };
}
