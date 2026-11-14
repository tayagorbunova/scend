import type { StampBorder } from "@/features/editor/state/editor-state";

export type BorderVersion = "paper" | "framed" | "inked";

type ThicknessRange = { min: number; max: number; default: number };

export const BORDER_THICKNESS: Record<BorderVersion, ThicknessRange> = {
  paper: { min: 2, max: 48, default: 20 },
  framed: { min: 2, max: 48, default: 20 },
  inked: { min: 1, max: 10, default: 3 },
};

export const DEFAULT_BORDER_COLOR: StampBorder["color"] = "#fbf6ec";

export function toBorderVersion(current: string): BorderVersion {
  return current === "framed" || current === "inked" ? current : "paper";
}

export function clampThickness(version: BorderVersion, thickness: number) {
  const range = BORDER_THICKNESS[version];

  return Math.min(range.max, Math.max(range.min, thickness));
}
