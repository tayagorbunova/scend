import { MAX_TEXT_BLOCKS, MAX_TEXT_LENGTH } from "@scend/contracts";
import { Button } from "@/ui/button";
import { ColorPicker } from "@/ui/color-picker";
import { TextField } from "@/ui/text-field";
import { useStampEditorStore } from "../../store";
import styles from "../controls.module.css";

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
        <p id="inline-text-instructions" className={styles.hint}>
          Enter: new line. Click outside or press Ctrl/Cmd+Enter to save. Escape: cancel.
        </p>
      )}
      <div className={styles.row}>
        <Button variant="secondary" isDisabled={!canAddText} onPress={addText}>
          Add text
        </Button>
      </div>
      {selectedText && (
        <>
          <TextField
            label="Text"
            multiline
            rows={3}
            maxLength={MAX_TEXT_LENGTH}
            value={selectedText.text}
            onChange={(text) => updateText(selectedText.id, { text })}
          />
          <ColorPicker
            label="Text color"
            value={selectedText.fill}
            onChange={(fill) => updateText(selectedText.id, { fill })}
          />
          <div className={styles.row}>
            <Button variant="secondary" onPress={() => startEditing(selectedText.id)}>
              Edit on stamp
            </Button>
            <Button variant="secondary" onPress={() => deleteText(selectedText.id)}>
              Delete text
            </Button>
          </div>
        </>
      )}
    </>
  );
}
