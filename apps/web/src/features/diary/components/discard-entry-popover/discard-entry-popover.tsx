import type { RefObject } from "react";
import { Button } from "@/ui/button";
import { ConfirmPopover } from "@/ui/popover";

type DiscardEntryPopoverProps = {
  triggerRef: RefObject<Element | null>;
  isOpen: boolean;
  draftKind: "new" | "edit";
  onKeepWriting: () => void;
  onDiscard: () => void;
};

export function DiscardEntryPopover({
  triggerRef,
  isOpen,
  draftKind,
  onKeepWriting,
  onDiscard,
}: DiscardEntryPopoverProps) {
  const message =
    draftKind === "new" ? "You haven't posted it yet." : "Your changes to this entry aren't saved.";

  function handleOpenChange(isNowOpen: boolean) {
    if (!isNowOpen) {
      onKeepWriting();
    }
  }

  return (
    <ConfirmPopover
      triggerRef={triggerRef}
      isOpen={isOpen}
      title="Discard this entry?"
      placement="bottom"
      actions={
        <>
          <Button variant="secondary" onPress={onKeepWriting}>
            Keep writing
          </Button>
          <Button onPress={onDiscard}>Discard</Button>
        </>
      }
      onOpenChange={handleOpenChange}
    >
      <p>{message}</p>
    </ConfirmPopover>
  );
}
