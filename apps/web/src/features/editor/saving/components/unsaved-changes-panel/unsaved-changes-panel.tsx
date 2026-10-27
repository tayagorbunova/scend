import type { RefObject } from "react";
import { Button } from "@/ui/button";
import { Message } from "@/ui/message";
import { ConfirmPopover } from "@/ui/popover";

type UnsavedChangesPanelProps = {
  triggerRef: RefObject<Element | null>;
  isOpen: boolean;
  saveLabel: string;
  isSaving: boolean;
  isSaveDisabled: boolean;
  errorMessage: string | null;
  onKeepEditing: () => void;
  onDiscard: () => void;
  onSave: () => void;
};

export function UnsavedChangesPanel({
  triggerRef,
  isOpen,
  saveLabel,
  isSaving,
  isSaveDisabled,
  errorMessage,
  onKeepEditing,
  onDiscard,
  onSave,
}: UnsavedChangesPanelProps) {
  function handleOpenChange(isNowOpen: boolean) {
    if (!isNowOpen && !isSaving) {
      onKeepEditing();
    }
  }

  return (
    <ConfirmPopover
      triggerRef={triggerRef}
      isOpen={isOpen}
      title="You have unsaved changes"
      placement="left bottom"
      actions={
        <>
          <Button variant="secondary" isDisabled={isSaving} onPress={onDiscard}>
            Discard
          </Button>
          <Button isPending={isSaving} isDisabled={isSaveDisabled} onPress={onSave}>
            {saveLabel}
          </Button>
        </>
      }
      onOpenChange={handleOpenChange}
    >
      <p>Save them before you leave this stamp?</p>
      {errorMessage && <Message kind="alert">{errorMessage}</Message>}
    </ConfirmPopover>
  );
}
