import { Button } from "@/ui/button";
import { Dialog } from "@/ui/dialog";
import { Message } from "@/ui/message";
import type { SaveState } from "../../hooks";

type UnsavedChangesDialogProps = {
  open: boolean;
  saveLabel: string;
  saveState: SaveState;
  isSaveDisabled: boolean;
  onKeepEditing: () => void;
  onDiscard: () => void;
  onSave: () => void;
};

export default function UnsavedChangesDialog({
  open,
  saveLabel,
  saveState,
  isSaveDisabled,
  onKeepEditing,
  onDiscard,
  onSave,
}: UnsavedChangesDialogProps) {
  const isSaving = saveState.status === "saving";

  const actions = (
    <>
      <Button variant="secondary" onPress={onKeepEditing}>
        Keep editing
      </Button>
      <Button variant="secondary" isDisabled={isSaving} onPress={onDiscard}>
        Discard changes
      </Button>
      <Button isPending={isSaving} isDisabled={isSaveDisabled} onPress={onSave}>
        {saveLabel}
      </Button>
    </>
  );

  return (
    <Dialog open={open} title="You have unsaved changes" actions={actions} onClose={onKeepEditing}>
      <p>Save them before going back to your collection?</p>
      {saveState.status === "error" && <Message kind="alert">{saveState.message}</Message>}
      <Message kind="status">{isSaving && "Saving…"}</Message>
    </Dialog>
  );
}
