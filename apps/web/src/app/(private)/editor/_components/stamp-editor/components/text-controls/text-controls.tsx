import { MAX_TEXT_BLOCKS, MAX_TEXT_LENGTH } from "@scend/contracts";
import { useStampEditorStore } from "../../store";

export default function TextControls() {
  const isEditing = useStampEditorStore((state) =>
    state.stamp.texts.some((text) => text.id === state.editingTextId),
  );
  const selectedText = useStampEditorStore((state) =>
    state.stamp.texts.find(
      (text) => state.selection?.kind === "text" && text.id === state.selection.id,
    ),
  );
  const canAddText = useStampEditorStore((state) => state.stamp.texts.length < MAX_TEXT_BLOCKS);
  const addText = useStampEditorStore((state) => state.addText);
  const startEditing = useStampEditorStore((state) => state.startEditing);
  const updateText = useStampEditorStore((state) => state.updateText);
  const deleteText = useStampEditorStore((state) => state.deleteText);

  return (
    <>
      {isEditing && (
        <p id="inline-text-instructions">
          Enter: new line. Click outside or press Ctrl/Cmd+Enter to save. Escape: cancel.
        </p>
      )}
      <button type="button" disabled={!canAddText} onClick={addText}>
        Add text
      </button>
      {selectedText && (
        <div>
          <button type="button" onClick={() => startEditing(selectedText.id)}>
            Edit on stamp
          </button>
          <label>
            Text
            <textarea
              rows={3}
              maxLength={MAX_TEXT_LENGTH}
              value={selectedText.text}
              onChange={(event) => updateText(selectedText.id, { text: event.target.value })}
            />
          </label>
          <label>
            Text color
            <input
              type="color"
              value={selectedText.fill}
              onChange={(event) => updateText(selectedText.id, { fill: event.target.value })}
            />
          </label>
          <button type="button" onClick={() => deleteText(selectedText.id)}>
            Delete text
          </button>
        </div>
      )}
    </>
  );
}
