import type Konva from "konva";
import type { ElementTransform } from "../../state/editor-state";

export function readTransform(node: Konva.Node): ElementTransform {
  return { x: node.x(), y: node.y(), rotation: node.rotation(), scale: node.scaleX() };
}
