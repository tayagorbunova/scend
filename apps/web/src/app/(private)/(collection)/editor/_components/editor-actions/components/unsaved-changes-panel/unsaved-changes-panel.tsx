import type { RefObject } from "react";
import { Button } from "@/ui/button";
import { Message } from "@/ui/message";
import { Popover } from "@/ui/popover";
import type { SaveState } from "../../hooks";

type UnsavedChangesPanelProps = {
  triggerRef: RefObject<Element | null>;
  open: boolean;
  saveLabel: string;
  saveState: SaveState;
  isSaveDisabled: boolean;
  onKeepEditing: () => void;
  onDiscard: () => void;
  onSave: () => void;
};

export default function UnsavedChangesPanel({
  triggerRef,
  open,
  saveLabel,
  saveState,
  isSaveDisabled,
  onKeepEditing,
  onDiscard,
  onSave,
}: UnsavedChangesPanelProps) {
  const isSaving = saveState.status === "saving";

  const actions = (
    <>
      <Button variant="secondary" isDisabled={isSaving} onPress={onDiscard}>
        Discard
      </Button>
      <Button isPending={isSaving} isDisabled={isSaveDisabled} onPress={onSave}>
        {saveLabel}
      </Button>
    </>
  );

  return (
    <Popover
      triggerRef={triggerRef}
      open={open}
      title="You have unsaved changes"
      actions={actions}
      placement="left bottom"
      onClose={onKeepEditing}
    >
      <p>Save them before you leave this stamp?</p>
      {saveState.status === "error" && <Message kind="alert">{saveState.message}</Message>}
      <Message kind="status">{isSaving && "Saving…"}</Message>
    </Popover>
  );
}
