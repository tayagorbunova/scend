"use client";

import type { DiaryEntry as Entry } from "@scend/contracts";
import { useRef, type PropsWithChildren, type Ref } from "react";
import { Button } from "@/ui/button";
import { IconButton } from "@/ui/icon-button";
import { BinIcon, PencilIcon } from "@/ui/icons";
import { Message } from "@/ui/message";
import { ConfirmPopover } from "@/ui/popover";
import { PhotoGrid } from "../photo-grid/photo-grid";
import { formatEntryDate } from "./format-entry-date";
import styles from "./diary-entry.module.css";

export type EntryDeletion =
  { status: "confirming" } | { status: "pending" } | { status: "error"; message: string };

type DiaryEntryTopProps = PropsWithChildren<{
  entry: Entry;
}>;

export function DiaryEntryTop({ entry, children }: DiaryEntryTopProps) {
  return (
    <div className={styles.top}>
      <time className={styles.date} dateTime={entry.createdAt}>
        {formatEntryDate(entry.createdAt)}
      </time>
      {children}
    </div>
  );
}

type DiaryEntryProps = {
  entry: Entry;
  deletion: EntryDeletion | null;
  isLocked: boolean;
  editButtonRef?: Ref<HTMLButtonElement>;
  onEdit: () => void;
  onAskToDelete: () => void;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
};

export function DiaryEntry({
  entry,
  deletion,
  isLocked,
  editButtonRef,
  onEdit,
  onAskToDelete,
  onCancelDelete,
  onConfirmDelete,
}: DiaryEntryProps) {
  const deleteButtonRef = useRef<HTMLButtonElement>(null);
  const isDeleting = deletion?.status === "pending";
  const dateLabel = formatEntryDate(entry.createdAt);

  function handleOpenChange(isOpen: boolean) {
    if (!isOpen && !isDeleting) {
      onCancelDelete();
    }
  }

  return (
    <article
      className={styles.entry}
      aria-label={`Entry from ${dateLabel}`}
      data-deleting={isDeleting || undefined}
    >
      <DiaryEntryTop entry={entry}>
        <div className={styles.actions}>
          <IconButton
            ref={editButtonRef}
            label={`Edit entry from ${dateLabel}`}
            variant="ghost"
            size="sm"
            isDisabled={isLocked}
            onPress={onEdit}
          >
            <PencilIcon />
          </IconButton>
          <IconButton
            ref={deleteButtonRef}
            label={`Delete entry from ${dateLabel}`}
            variant="ghost"
            size="sm"
            isDisabled={isLocked}
            onPress={onAskToDelete}
          >
            <BinIcon />
          </IconButton>
        </div>
      </DiaryEntryTop>
      {entry.text && (
        <p className={styles.text} dir="auto">
          {entry.text}
        </p>
      )}
      <PhotoGrid photos={entry.photos} />
      <ConfirmPopover
        triggerRef={deleteButtonRef}
        isOpen={deletion !== null}
        title="Delete this entry?"
        placement="bottom end"
        actions={
          <>
            <Button variant="secondary" isDisabled={isDeleting} onPress={onCancelDelete}>
              Cancel
            </Button>
            <Button isPending={isDeleting} onPress={onConfirmDelete}>
              Delete
            </Button>
          </>
        }
        onOpenChange={handleOpenChange}
      >
        <p>This can&apos;t be undone.</p>
        {deletion?.status === "error" && <Message kind="alert">{deletion.message}</Message>}
      </ConfirmPopover>
    </article>
  );
}
