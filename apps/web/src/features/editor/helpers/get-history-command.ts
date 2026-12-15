export type HistoryCommand = "undo" | "redo";

export type HistoryKeyPress = Pick<
  KeyboardEvent,
  "key" | "metaKey" | "ctrlKey" | "shiftKey" | "altKey"
>;

export function getHistoryCommand(press: HistoryKeyPress): HistoryCommand | null {
  if (!(press.metaKey || press.ctrlKey) || press.altKey) {
    return null;
  }

  const key = press.key.toLowerCase();

  if (key === "z") {
    return press.shiftKey ? "redo" : "undo";
  }

  return key === "y" && press.ctrlKey ? "redo" : null;
}
