"use client";

import type { Stamp } from "@scend/contracts";
import { useRef, useState, type ComponentProps } from "react";
import { getApiErrorMessage } from "@/lib/api/get-api-error-message";
import type { StampDeletion } from "@/lib/stamps/use-stamp-deletion";
import { Button } from "@/ui/button";
import { IconButton } from "@/ui/icon-button";
import { BinIcon } from "@/ui/icons";
import { Message } from "@/ui/message";
import { ConfirmPopover, type PopoverPlacement } from "@/ui/popover";
import { getDiaryLossWarning } from "./get-diary-loss-warning";
import { useDiaryEntryCount } from "./use-diary-entry-count";

const DELETE_ERROR_MESSAGE = "Could not delete this stamp. Please try again.";

const VARIANTS = {
  plain: { variant: "danger" },
  paper: { variant: "paper-danger", size: "key", tooltipPlacement: "bottom" },
} satisfies Record<
  string,
  Pick<ComponentProps<typeof IconButton>, "variant" | "size" | "tooltipPlacement">
>;

type DeleteStampButtonProps = {
  id: Stamp["id"];
  deletion: StampDeletion;
  variant: keyof typeof VARIANTS;
  placement: PopoverPlacement;
};

export function DeleteStampButton({ id, deletion, variant, placement }: DeleteStampButtonProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const diaryLossWarning = getDiaryLossWarning(useDiaryEntryCount(id, isConfirming));

  function askToConfirm() {
    deletion.clearError();
    setIsConfirming(true);
  }

  function cancel() {
    setIsConfirming(false);
  }

  function handleOpenChange(isOpen: boolean) {
    if (!isOpen && !deletion.isDeleting) {
      cancel();
    }
  }

  return (
    <>
      <IconButton
        {...VARIANTS[variant]}
        ref={buttonRef}
        label="Delete stamp"
        isDisabled={deletion.isLocked}
        onPress={askToConfirm}
      >
        <BinIcon />
      </IconButton>
      <ConfirmPopover
        triggerRef={buttonRef}
        isOpen={isConfirming}
        title="Delete this stamp?"
        placement={placement}
        actions={
          <>
            <Button variant="secondary" isDisabled={deletion.isDeleting} onPress={cancel}>
              Cancel
            </Button>
            <Button isPending={deletion.isDeleting} onPress={deletion.deleteStamp}>
              Delete
            </Button>
          </>
        }
        onOpenChange={handleOpenChange}
      >
        {diaryLossWarning && <p>{diaryLossWarning}</p>}
        <p>This can&apos;t be undone.</p>
        {deletion.error && (
          <Message kind="alert">
            {getApiErrorMessage(deletion.error, {}, DELETE_ERROR_MESSAGE)}
          </Message>
        )}
      </ConfirmPopover>
    </>
  );
}
