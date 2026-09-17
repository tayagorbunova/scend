import type { StampTextBlock } from "../../utils/types";

type TextControlsProps = {
  isEditing: boolean;
  selectedText: StampTextBlock | undefined;
  onAdd: () => void;
  onEdit: (text: StampTextBlock) => void;
  onChange: (id: string, changes: Partial<Omit<StampTextBlock, "id">>) => void;
  onDelete: () => void;
};

export default function TextControls({
  isEditing,
  selectedText,
  onAdd,
  onEdit,
  onChange,
  onDelete,
}: TextControlsProps) {
  return (
    <>
      {isEditing && (
        <p id="inline-text-instructions">
          Enter: new line. Click outside or press Ctrl/Cmd+Enter to save. Escape: cancel.
        </p>
      )}
      <button type="button" onClick={onAdd}>
        Add text
      </button>
      {selectedText && (
        <div>
          <button type="button" onClick={() => onEdit(selectedText)}>
            Edit on stamp
          </button>
          <label>
            Text
            <textarea
              rows={3}
              value={selectedText.text}
              onChange={(event) => onChange(selectedText.id, { text: event.target.value })}
            />
          </label>
          <label>
            Text color
            <input
              type="color"
              value={selectedText.fill}
              onChange={(event) => onChange(selectedText.id, { fill: event.target.value })}
            />
          </label>
          <button type="button" onClick={onDelete}>
            Delete text
          </button>
        </div>
      )}
    </>
  );
}
