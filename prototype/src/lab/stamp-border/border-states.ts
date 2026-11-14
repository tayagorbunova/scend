import type { StampBorder } from "@/features/editor/state/editor-state";
import { BORDER_THICKNESS, CAPTION_RATIO, DEFAULT_BORDER_COLOR, getMaxCaptionRatio } from "./border-layout";

type BorderState = {
  border: StampBorder | null;
  page: "main" | "detail";
};

function makeBorder(kind: StampBorder["kind"], changes: Partial<StampBorder> = {}): StampBorder {
  return {
    kind,
    thickness: BORDER_THICKNESS.default,
    captionRatio: CAPTION_RATIO.default,
    color: DEFAULT_BORDER_COLOR[kind],
    ...changes,
  };
}

function makeTallestCaption(): StampBorder {
  const border = makeBorder("caption", { thickness: BORDER_THICKNESS.max, color: "#1f1d2b" });

  return { ...border, captionRatio: getMaxCaptionRatio(border) };
}

const BORDER_STATES: Record<string, BorderState> = {
  none: { border: null, page: "main" },
  frame: { border: makeBorder("frame"), page: "main" },
  caption: { border: makeBorder("caption"), page: "main" },
  line: { border: makeBorder("line"), page: "main" },
  thinnest: { border: makeBorder("frame", { thickness: BORDER_THICKNESS.min }), page: "main" },
  thickest: { border: makeBorder("frame", { thickness: BORDER_THICKNESS.max }), page: "main" },
  "custom-colour": { border: makeBorder("frame", { color: "#a7d3e8" }), page: "main" },
  "colour-page": { border: makeBorder("frame", { color: "#a7d3e8" }), page: "detail" },
  stress: { border: makeTallestCaption(), page: "main" },
};

export function getBorderState(stateId: string): BorderState {
  return BORDER_STATES[stateId] ?? BORDER_STATES.none!;
}
