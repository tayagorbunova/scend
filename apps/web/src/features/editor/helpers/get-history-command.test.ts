import { describe, expect, it } from "vitest";
import { getHistoryCommand, type HistoryKeyPress } from "./get-history-command";

function press(
  key: string,
  modifiers: Partial<Omit<HistoryKeyPress, "key">> = {},
): HistoryKeyPress {
  return { key, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, ...modifiers };
}

describe("getHistoryCommand", () => {
  it("Cmd or Ctrl with Z undoes, with Shift redoes, and Ctrl with Y redoes", () => {
    expect(getHistoryCommand(press("z", { metaKey: true }))).toBe("undo");
    expect(getHistoryCommand(press("z", { ctrlKey: true }))).toBe("undo");
    expect(getHistoryCommand(press("Z", { metaKey: true, shiftKey: true }))).toBe("redo");
    expect(getHistoryCommand(press("Z", { ctrlKey: true, shiftKey: true }))).toBe("redo");
    expect(getHistoryCommand(press("y", { ctrlKey: true }))).toBe("redo");
  });

  it("ignores Z without Cmd or Ctrl, so typing a z never undoes", () => {
    expect(getHistoryCommand(press("z"))).toBeNull();
    expect(getHistoryCommand(press("z", { shiftKey: true }))).toBeNull();
    expect(getHistoryCommand(press("z", { metaKey: true, altKey: true }))).toBeNull();
  });
});
