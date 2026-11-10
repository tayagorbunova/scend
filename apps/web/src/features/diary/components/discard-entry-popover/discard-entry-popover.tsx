import type { RefObject } from "react";
import { Button } from "@/ui/button";
import { ConfirmPopover } from "@/ui/popover";

const COPY = {
  new: {
    title: "Discard this entry?",
    message: "You haven't posted it yet.",
    keep: "Keep writing",
  },
  edit: {
    title: "Discard your changes?",
    message: "Your changes to this entry aren't saved.",
    keep: "Keep editing",
  },
};

type DiscardEntryPopoverProps = {
  triggerRef: RefObject<Element | null>;
  isOpen: boolean;
  draftKind: "new" | "edit";
  onKeep: () => void;
  onDiscard: () => void;
};

export function DiscardEntryPopover({
  triggerRef,
  isOpen,
  draftKind,
  onKeep,
  onDiscard,
}: DiscardEntryPopoverProps) {
  const copy = COPY[draftKind];

  function handleOpenChange(isNowOpen: boolean) {
    if (!isNowOpen) {
      onKeep();
    }
  }

  return (
    <ConfirmPopover
      triggerRef={triggerRef}
      isOpen={isOpen}
      title={copy.title}
      placement="bottom"
      actions={
        <>
          <Button variant="secondary" onPress={onKeep}>
            {copy.keep}
          </Button>
          <Button onPress={onDiscard}>Discard</Button>
        </>
      }
      onOpenChange={handleOpenChange}
    >
      <p>{copy.message}</p>
    </ConfirmPopover>
  );
}
