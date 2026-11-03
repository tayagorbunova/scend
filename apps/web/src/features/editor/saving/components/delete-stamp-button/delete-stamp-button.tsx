import type { Stamp } from "@scend/contracts";
import { useRef, useState } from "react";
import { getDiaryLossWarning, useDiaryEntryCount } from "@/features/diary";
import { Button } from "@/ui/button";
import { IconButton } from "@/ui/icon-button";
import { BinIcon } from "@/ui/icons";
import { Message } from "@/ui/message";
import { ConfirmPopover } from "@/ui/popover";
import { getStampWriteErrorMessage } from "../../helpers/stamp-write-messages";
import type { StampWriteMutation } from "../../hooks/use-stamp-write";

type DeleteStampButtonProps = {
  id: Stamp["id"];
  write: StampWriteMutation;
  isLocked: boolean;
};

export function DeleteStampButton({ id, write, isLocked }: DeleteStampButtonProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const diaryLossWarning = getDiaryLossWarning(useDiaryEntryCount(id, isConfirming));
  const isDeleting = isLocked && write.variables?.kind === "delete";
  let errorMessage = null;

  if (write.error && write.variables?.kind === "delete") {
    errorMessage = getStampWriteErrorMessage(write.error, write.variables);
  }

  function askToConfirm() {
    if (write.isError) {
      write.reset();
    }

    setIsConfirming(true);
  }

  function cancel() {
    setIsConfirming(false);
  }

  function handleOpenChange(isOpen: boolean) {
    if (!isOpen && !isDeleting) {
      cancel();
    }
  }

  function confirmDelete() {
    if (!isLocked) {
      write.mutate({ kind: "delete", id });
    }
  }

  return (
    <>
      <IconButton
        ref={buttonRef}
        variant="danger"
        label="Delete stamp"
        isDisabled={isLocked}
        onPress={askToConfirm}
      >
        <BinIcon />
      </IconButton>
      <ConfirmPopover
        triggerRef={buttonRef}
        isOpen={isConfirming}
        title="Delete this stamp?"
        placement="left bottom"
        actions={
          <>
            <Button variant="secondary" isDisabled={isDeleting} onPress={cancel}>
              Cancel
            </Button>
            <Button isPending={isDeleting} onPress={confirmDelete}>
              Delete
            </Button>
          </>
        }
        onOpenChange={handleOpenChange}
      >
        {diaryLossWarning && <p>{diaryLossWarning}</p>}
        <p>This can&apos;t be undone.</p>
        {errorMessage && <Message kind="alert">{errorMessage}</Message>}
      </ConfirmPopover>
    </>
  );
}
