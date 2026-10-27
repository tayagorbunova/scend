import {
  getSelectedTarget,
  type EditorState,
  type EditorTarget,
  type StampText,
} from "../../../state/editor-state";

const MOVE_STEP = 5;
const ROTATION_STEP = 5;
const SCALE_FACTOR = 1.05;

export type KeyboardAction =
  | { type: "select"; target: EditorTarget }
  | { type: "clearSelection" }
  | { type: "moveSelection"; dx: number; dy: number }
  | { type: "rotateSelection"; degrees: number }
  | { type: "scaleSelection"; factor: number }
  | { type: "startEditing"; id: StampText["id"] }
  | { type: "deleteText"; id: StampText["id"] };

export type KeyPress = Pick<
  KeyboardEvent,
  "key" | "code" | "shiftKey" | "ctrlKey" | "metaKey" | "altKey"
>;

const ARROW_MOVES: Partial<Record<string, { dx: number; dy: number }>> = {
  ArrowLeft: { dx: -MOVE_STEP, dy: 0 },
  ArrowRight: { dx: MOVE_STEP, dy: 0 },
  ArrowUp: { dx: 0, dy: -MOVE_STEP },
  ArrowDown: { dx: 0, dy: MOVE_STEP },
};

const ROTATIONS_BY_CODE: Partial<Record<string, number>> = {
  BracketLeft: -ROTATION_STEP,
  BracketRight: ROTATION_STEP,
};

const SCALE_FACTORS: Partial<Record<string, number>> = {
  "+": SCALE_FACTOR,
  "=": SCALE_FACTOR,
  "-": 1 / SCALE_FACTOR,
};

function getTabOrder(state: EditorState): EditorTarget[] {
  const texts = state.texts.map((text): EditorTarget => ({ kind: "text", id: text.id }));

  if (state.photo?.naturalSize) {
    return [{ kind: "photo" }, ...texts];
  }

  return texts;
}

function isSameTarget(first: EditorTarget, second: EditorTarget) {
  if (first.kind === "photo" || second.kind === "photo") {
    return first.kind === second.kind;
  }

  return first.id === second.id;
}

function getTabAction(press: KeyPress, state: EditorState): KeyboardAction | null {
  const order = getTabOrder(state);
  const selected = getSelectedTarget(state);
  const index = selected ? order.findIndex((target) => isSameTarget(target, selected)) : -1;
  let next: EditorTarget | undefined;

  if (index === -1) {
    next = press.shiftKey ? order.at(-1) : order.at(0);
  } else {
    next = order[index + (press.shiftKey ? -1 : 1)];
  }

  return next ? { type: "select", target: next } : null;
}

function getSelectionAction(press: KeyPress, selected: EditorTarget): KeyboardAction | null {
  if (press.key === "Escape") {
    return { type: "clearSelection" };
  }

  const move = ARROW_MOVES[press.key];

  if (move) {
    return { type: "moveSelection", ...move };
  }

  const degrees = ROTATIONS_BY_CODE[press.code];

  if (degrees !== undefined) {
    return { type: "rotateSelection", degrees };
  }

  const factor = SCALE_FACTORS[press.key];

  if (factor !== undefined) {
    return { type: "scaleSelection", factor };
  }

  if (selected.kind !== "text") {
    return null;
  }

  if (press.key === "Enter") {
    return { type: "startEditing", id: selected.id };
  }

  if (press.key === "Delete" || press.key === "Backspace") {
    return { type: "deleteText", id: selected.id };
  }

  return null;
}

export function getKeyboardAction(press: KeyPress, state: EditorState): KeyboardAction | null {
  if (state.interaction.kind === "text" && state.interaction.isEditing) {
    return null;
  }

  if (press.ctrlKey || press.metaKey || press.altKey) {
    return null;
  }

  if (press.key === "Tab") {
    return getTabAction(press, state);
  }

  const selected = getSelectedTarget(state);

  return selected ? getSelectionAction(press, selected) : null;
}
