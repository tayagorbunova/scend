import { Dialog } from "@/app/(private)/_components";
import type { SaveState } from "../../hooks";

type UnsavedChangesDialogProps = {
  open: boolean;
  saveLabel: string;
  saveState: SaveState;
  onKeepEditing: () => void;
  onDiscard: () => void;
  onSave: () => void;
};

export default function UnsavedChangesDialog({
  open,
  saveLabel,
  saveState,
  onKeepEditing,
  onDiscard,
  onSave,
}: UnsavedChangesDialogProps) {
  const isSaving = saveState.status === "saving";

  function handleDiscardClick() {
    if (isSaving) {
      return;
    }

    onDiscard();
  }

  return (
    <Dialog open={open} title="You have unsaved changes" onClose={onKeepEditing}>
      <p>Save them before going back to your collection?</p>
      {saveState.status === "error" && <p role="alert">{saveState.message}</p>}
      <p role="status">{isSaving && "Saving…"}</p>
      <button type="button" onClick={onKeepEditing}>
        Keep editing
      </button>
      <button type="button" aria-disabled={isSaving} onClick={handleDiscardClick}>
        Discard changes
      </button>
      <button type="button" aria-disabled={isSaving} onClick={onSave}>
        {saveLabel}
      </button>
    </Dialog>
  );
}
