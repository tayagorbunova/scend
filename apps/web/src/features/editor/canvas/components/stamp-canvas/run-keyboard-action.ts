import type { EditorActions } from "../../../state/editor-store";
import type { KeyboardAction } from "./get-keyboard-action";

export function runKeyboardAction(action: KeyboardAction, actions: EditorActions) {
  switch (action.type) {
    case "select":
      actions.select(action.target);
      break;

    case "clearSelection":
      actions.clearSelection();
      break;

    case "moveSelection":
      actions.moveSelection(action.dx, action.dy);
      break;

    case "rotateSelection":
      actions.rotateSelection(action.degrees);
      break;

    case "scaleSelection":
      actions.scaleSelection(action.factor);
      break;

    case "startEditing":
      actions.startEditing(action.id);
      break;

    case "deleteText":
      actions.deleteText(action.id);
      break;
  }
}
