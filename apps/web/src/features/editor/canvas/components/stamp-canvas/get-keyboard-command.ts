import { getLayerStack } from "../../../helpers/layer-stack";
import { getSelectedTarget, selectIsEditingText } from "../../../state/editor-selectors";
import type { EditorState, EditorTarget } from "../../../types/editor-state";
import type { EditorActions } from "../../../state/editor-store";

export const MOVE_STEP = 1;
const ROTATION_STEP = 5;
const SCALE_FACTOR = 1.05;

export type KeyboardCommand = (actions: EditorActions) => void;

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

export function isMoveKey(key: string) {
  return ARROW_MOVES[key] !== undefined;
}

function getTabOrder(state: EditorState): EditorTarget[] {
  return getLayerStack(state).flatMap((layer): EditorTarget[] => {
    if (layer.kind === "photo") {
      return layer.photo.naturalSize ? [{ kind: "photo", id: layer.photo.id }] : [];
    }

    if (layer.kind === "text") {
      return [{ kind: "text", id: layer.text.id }];
    }

    return [];
  });
}

function isSameTarget(first: EditorTarget, second: EditorTarget) {
  return first.kind === second.kind && first.id === second.id;
}

function getNextTarget(press: KeyPress, state: EditorState): EditorTarget | undefined {
  const order = getTabOrder(state);
  const selected = getSelectedTarget(state);
  const index = selected ? order.findIndex((target) => isSameTarget(target, selected)) : -1;

  if (index === -1) {
    return press.shiftKey ? order.at(-1) : order.at(0);
  }

  return order[index + (press.shiftKey ? -1 : 1)];
}

function getTabCommand(press: KeyPress, state: EditorState): KeyboardCommand | null {
  const next = getNextTarget(press, state);

  return next ? (actions) => actions.select(next) : null;
}

function getSelectionCommand(press: KeyPress, selected: EditorTarget): KeyboardCommand | null {
  if (press.key === "Escape") {
    return (actions) => actions.clearSelection();
  }

  const move = ARROW_MOVES[press.key];

  if (move) {
    return (actions) => actions.moveSelection(move.dx, move.dy);
  }

  const degrees = ROTATIONS_BY_CODE[press.code];

  if (degrees !== undefined) {
    return (actions) => actions.rotateSelection(degrees);
  }

  const factor = SCALE_FACTORS[press.key];

  if (factor !== undefined) {
    return (actions) => actions.scaleSelection(factor);
  }

  const { id } = selected;

  if (press.key === "Delete" || press.key === "Backspace") {
    return selected.kind === "photo"
      ? (actions) => actions.removePhoto(id)
      : (actions) => actions.deleteText(id);
  }

  if (press.key === "Enter" && selected.kind === "text") {
    return (actions) => actions.startEditing(id);
  }

  return null;
}

export function getKeyboardCommand(press: KeyPress, state: EditorState): KeyboardCommand | null {
  if (selectIsEditingText(state)) {
    return null;
  }

  if (press.ctrlKey || press.metaKey || press.altKey) {
    return null;
  }

  if (press.key === "Tab") {
    return getTabCommand(press, state);
  }

  const selected = getSelectedTarget(state);

  return selected ? getSelectionCommand(press, selected) : null;
}
