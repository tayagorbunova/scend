import { MAX_BORDER_THICKNESS, MIN_BORDER_THICKNESS } from "@scend/contracts";
import type { StampBorder } from "@/features/editor/types/editor-state";
import { EDGE_TYPES, type EdgeKind } from "./edge-types";

type EdgeFixture = {
  edge: EdgeKind;
  size: number;
  frame?: { kind: StampBorder["kind"]; thickness?: number };
  isPanelOpen?: boolean;
};

const FIXTURES: Record<string, EdgeFixture> = {
  perforated: { edge: "perforated", size: EDGE_TYPES.perforated.default, isPanelOpen: true },
  plain: { edge: "plain", size: EDGE_TYPES.plain.default, isPanelOpen: true },
  wavy: { edge: "wavy", size: EDGE_TYPES.wavy.default, isPanelOpen: true },
  "smallest-notches": { edge: "perforated", size: EDGE_TYPES.perforated.min },
  "largest-notches": { edge: "perforated", size: EDGE_TYPES.perforated.max },
  "square-corners": { edge: "plain", size: EDGE_TYPES.plain.min },
  "roundest-corners": { edge: "plain", size: EDGE_TYPES.plain.max },
  "smallest-waves": { edge: "wavy", size: EDGE_TYPES.wavy.min },
  "largest-waves": { edge: "wavy", size: EDGE_TYPES.wavy.max },
  "even-frame": { edge: "perforated", size: EDGE_TYPES.perforated.max, frame: { kind: "frame" } },
  "caption-frame": { edge: "wavy", size: EDGE_TYPES.wavy.max, frame: { kind: "caption" } },
  "line-frame": { edge: "plain", size: EDGE_TYPES.plain.max, frame: { kind: "line" } },
  "thinnest-frame": {
    edge: "plain",
    size: EDGE_TYPES.plain.max,
    frame: { kind: "frame", thickness: MIN_BORDER_THICKNESS },
  },
  stress: {
    edge: "plain",
    size: EDGE_TYPES.plain.max,
    frame: { kind: "caption", thickness: MAX_BORDER_THICKNESS },
  },
};

export function findEdgeFixture(stateId: string) {
  const fixture = FIXTURES[stateId];

  if (!fixture) {
    throw new Error(`The stamp-edge state "${stateId}" has no fixture in edge-fixtures.ts.`);
  }

  return fixture;
}
