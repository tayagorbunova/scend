export type EdgeKind = "perforated" | "plain" | "wavy";

type EdgeType = {
  label: string;
  sizeLabel: string;
  min: number;
  max: number;
  default: number;
};

export const EDGE_TYPES: Record<EdgeKind, EdgeType> = {
  perforated: { label: "Perforated", sizeLabel: "Notch size", min: 5, max: 16, default: 10 },
  plain: { label: "Plain", sizeLabel: "Corner radius", min: 0, max: 60, default: 12 },
  wavy: { label: "Wavy", sizeLabel: "Wave size", min: 3, max: 12, default: 7 },
};

export const EDGE_KINDS = Object.keys(EDGE_TYPES) as EdgeKind[];
