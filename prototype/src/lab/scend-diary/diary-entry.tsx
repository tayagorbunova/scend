import { useRef, type ReactNode, type Ref } from "react";
import { Button } from "@/ui/button";
import { BinIcon, PencilIcon } from "@/ui/icons";
import { Message } from "@/ui/message";
import { ConfirmPopover } from "@/ui/popover";
import type { DiaryEntry } from "./mock-entries";
import { PhotoGrid } from "./photo-grid";
import type { Scenario } from "./scenarios";

const longDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long" });
const longDateWithYear = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });

function parseDay(day: string) {
  const [year, month, date] = day.split("-").map(Number);

  return new Date(year!, month! - 1, date);
}

export function formatEntryDate(day: string) {
  const date = parseDay(day);

  return date.getFullYear() === new Date().getFullYear() ? longDate.format(date) : longDateWithYear.format(date);
}

export type DeleteStatus = NonNullable<Scenario["deleting"]>["status"];

type DiaryEntryDateProps = {
  entry: DiaryEntry;
  children?: ReactNode;
};

export function DiaryEntryTop({ entry, children }: DiaryEntryDateProps) {
  return (
    <div className="diary-entry__top">
      <time className="diary-entry__date" dateTime={entry.addedAt}>
        {formatEntryDate(entry.addedAt)}
      </time>
      {children}
    </div>
  );
}

type DiaryEntryViewProps = {
  entry: DiaryEntry;
  deleteStatus: DeleteStatus | null;
  isLocked: boolean;
  editButtonRef: Ref<HTMLButtonElement>;
  onEdit: () => void;
  onAskDelete: () => void;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
};

export function DiaryEntryView({
  entry,
  deleteStatus,
  isLocked,
  editButtonRef,
  onEdit,
  onAskDelete,
  onCancelDelete,
  onConfirmDelete,
}: DiaryEntryViewProps) {
  const deleteButtonRef = useRef<HTMLButtonElement>(null);
  const isDeleting = deleteStatus === "pending";
  const dateLabel = formatEntryDate(entry.addedAt);

  function handleOpenChange(isOpen: boolean) {
    if (!isOpen && !isDeleting) {
      onCancelDelete();
    }
  }

  return (
    <>
      <DiaryEntryTop entry={entry}>
        <div className="diary-entry__actions">
          <button
            ref={editButtonRef}
            type="button"
            className="diary-action"
            aria-label={`Edit entry from ${dateLabel}`}
            disabled={isLocked}
            onClick={onEdit}
          >
            <PencilIcon />
          </button>
          <button
            ref={deleteButtonRef}
            type="button"
            className="diary-action"
            aria-label={`Delete entry from ${dateLabel}`}
            disabled={isLocked}
            onClick={onAskDelete}
          >
            <BinIcon />
          </button>
        </div>
      </DiaryEntryTop>
      <div className="diary-entry__body">
        {entry.text && <p className="diary-entry__text" dir="auto">{entry.text}</p>}
        <PhotoGrid photos={entry.photos} />
      </div>
      <ConfirmPopover
        triggerRef={deleteButtonRef}
        isOpen={deleteStatus !== null}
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
        {deleteStatus === "error" && <Message kind="alert">Couldn&apos;t delete this entry. Please try again.</Message>}
      </ConfirmPopover>
    </>
  );
}
