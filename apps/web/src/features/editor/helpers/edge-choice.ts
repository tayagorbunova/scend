import { DEFAULT_EDGE_SIZES } from "../constants/editor-defaults";
import type { EdgeChoice, StampEdge } from "../types/editor-state";

export function toEdgeChoice(edge: StampEdge): EdgeChoice {
  return { kind: edge.kind, sizes: { ...DEFAULT_EDGE_SIZES, [edge.kind]: edge.size } };
}

export function getStampEdge(choice: EdgeChoice): StampEdge {
  return { kind: choice.kind, size: choice.sizes[choice.kind] };
}
