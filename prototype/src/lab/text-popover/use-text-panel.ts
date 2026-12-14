import { MAX_TEXT_BLOCKS } from "@scend/contracts";
import { useEditorActions, useEditorStore } from "@/features/editor/state/editor-provider";
import { selectSelectedText } from "@/features/editor/state/editor-selectors";
import type { StampText } from "@/features/editor/types/editor-state";

export function textLabel(text: StampText, index: number) {
  return text.text.replace(/\s+/g, " ").trim() || `Empty text ${index + 1}`;
}

export function textSize(text: StampText) {
  return Math.round(text.fontSize * text.scaleX);
}

export function useTextPanel() {
  const texts = useEditorStore((state) => state.texts);
  const selected = useEditorStore(selectSelectedText);
  const actions = useEditorActions();

  return {
    texts,
    selected,
    isFull: texts.length >= MAX_TEXT_BLOCKS,
    add: () => actions.addText(crypto.randomUUID()),
    select: (id: string) => actions.select({ kind: "text", id }),
    remove: actions.deleteText,
    // shortcut: the store has no setText, so a panel edit is a zero-length inline edit
    setText: (id: string, text: string) => {
      actions.startEditing(id);
      actions.finishEditing({ result: "save", text });
    },
    setSize: (size: number) => {
      if (selected) {
        actions.scaleSelection(size / (selected.fontSize * selected.scaleX));
      }
    },
  };
}
