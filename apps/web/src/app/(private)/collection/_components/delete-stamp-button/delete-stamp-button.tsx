"use client";

import { useState } from "react";
import type { Stamp } from "@scend/contracts";
import { Dialog } from "../../../_components";
import styles from "./delete-stamp-button.module.css";
import { useDeleteStamp } from "./hooks";

type DeleteStampButtonProps = {
  stampId: Stamp["id"];
  label: string;
};

export default function DeleteStampButton({ stampId, label }: DeleteStampButtonProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { deleteState, confirmDelete, resetDeleteState } = useDeleteStamp(stampId);

  const isPending = deleteState.status === "pending";

  function handleDeleteClick() {
    resetDeleteState();
    setIsDialogOpen(true);
  }

  return (
    <>
      <button type="button" aria-label={`Delete ${label}`} onClick={handleDeleteClick}>
        Delete
      </button>
      <Dialog open={isDialogOpen} title="Delete this stamp?" onClose={() => setIsDialogOpen(false)}>
        <p>This can&apos;t be undone.</p>
        {deleteState.status === "error" && <p role="alert">{deleteState.message}</p>}
        <p role="status">{isPending && "Deleting…"}</p>
        <button type="button" onClick={() => setIsDialogOpen(false)}>
          Cancel
        </button>
        <button
          type="button"
          className={styles.action}
          aria-disabled={isPending}
          onClick={confirmDelete}
        >
          Delete
        </button>
      </Dialog>
    </>
  );
}
