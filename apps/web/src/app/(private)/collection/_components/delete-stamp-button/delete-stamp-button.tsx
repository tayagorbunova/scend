"use client";

import { useState } from "react";
import type { Stamp } from "@scend/contracts";
import { Button } from "@/ui/button";
import { Dialog } from "@/ui/dialog";
import { Message } from "@/ui/message";
import { useDeleteStamp } from "./hooks";

type DeleteStampButtonProps = {
  stampId: Stamp["id"];
  label: string;
};

export default function DeleteStampButton({ stampId, label }: DeleteStampButtonProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { deleteState, confirmDelete, clearDeleteError } = useDeleteStamp(stampId);

  const isPending = deleteState.status === "pending";

  function handleDeleteClick() {
    clearDeleteError();
    setIsDialogOpen(true);
  }

  const actions = (
    <>
      <Button variant="secondary" onPress={() => setIsDialogOpen(false)}>
        Cancel
      </Button>
      <Button variant="danger" isPending={isPending} onPress={confirmDelete}>
        Delete
      </Button>
    </>
  );

  return (
    <>
      <Button variant="secondary" aria-label={`Delete ${label}`} onPress={handleDeleteClick}>
        Delete
      </Button>
      <Dialog
        open={isDialogOpen}
        title="Delete this stamp?"
        actions={actions}
        onClose={() => setIsDialogOpen(false)}
      >
        <p>This can&apos;t be undone.</p>
        {deleteState.status === "error" && <Message kind="alert">{deleteState.message}</Message>}
        <Message kind="status">{isPending && "Deleting…"}</Message>
      </Dialog>
    </>
  );
}
