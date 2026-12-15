import type { EditorDesign, EditorTarget } from "./editor-state";

export type HistoryStep = {
  name: string;
  target?: EditorTarget;
};

type HistoryEntry = {
  design: EditorDesign;
  step: HistoryStep;
};

export type EditorHistory = {
  past: HistoryEntry[];
  future: HistoryEntry[];
  lastRepeat: { key: string; at: number } | null;
};
