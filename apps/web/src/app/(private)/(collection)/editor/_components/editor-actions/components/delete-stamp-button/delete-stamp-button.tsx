import { useRef, useState } from "react";
import type { Stamp } from "@scend/contracts";
import { Button } from "@/ui/button";
import { IconButton } from "@/ui/icon-button";
import { BinIcon } from "@/ui/icons";
import { Message } from "@/ui/message";
import { Popover } from "@/ui/popover";
import { useDeleteStamp } from "./hooks";

type DeleteStampButtonProps = {
  stampId: Stamp["id"];
};

export default function DeleteStampButton({ stampId }: DeleteStampButtonProps) {
  const { deleteState, confirmDelete, clearDeleteError } = useDeleteStamp(stampId);

  const [isConfirming, setIsConfirming] = useState(false);

  const buttonRef = useRef<HTMLButtonElement>(null);

  const isDeleting = deleteState.status === "pending";

  function askToConfirm() {
    clearDeleteError();
    setIsConfirming(true);
  }

  function cancel() {
    setIsConfirming(false);
  }

  const actions = (
    <>
      <Button variant="secondary" isDisabled={isDeleting} onPress={cancel}>
        Cancel
      </Button>
      <Button isPending={isDeleting} onPress={confirmDelete}>
        Delete
      </Button>
    </>
  );

  return (
    <>
      <IconButton ref={buttonRef} variant="danger" label="Delete stamp" onPress={askToConfirm}>
        <BinIcon />
      </IconButton>
      <Popover
        triggerRef={buttonRef}
        open={isConfirming}
        title="Delete this stamp?"
        actions={actions}
        placement="left bottom"
        onClose={cancel}
      >
        <p>This can&apos;t be undone.</p>
        {deleteState.status === "error" && <Message kind="alert">{deleteState.message}</Message>}
      </Popover>
    </>
  );
}
