"use client";

import type { DiaryEntry as Entry, Stamp } from "@scend/contracts";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { useLeaveGuard } from "@/lib/leave-guard/leave-guard";
import { COLLECTION_ROUTE } from "@/lib/routes";
import { useUnsavedChangesWarning } from "@/lib/leave-guard/use-unsaved-changes-warning";
import { VisuallyHidden } from "@/ui/visually-hidden";
import { diaryEntriesQuery } from "../../helpers/diary-entries-query";
import {
  draftFromEntry,
  EMPTY_DRAFT,
  hasContent,
  isSameAsEntry,
  releasePreviews,
  toWriteRequest,
} from "../../helpers/drafts";
import type { Draft, DraftPhoto } from "../../types/draft";
import { DiaryComposer } from "../diary-composer/diary-composer";
import { DiaryEntries } from "../diary-entries/diary-entries";
import { DiaryEntry, DiaryEntryTop, type EntryDeletion } from "../diary-entry/diary-entry";
import { formatEntryDate } from "../diary-entry/format-entry-date";
import { DiscardEntryPopover } from "../discard-entry-popover/discard-entry-popover";
import { getDiaryWriteMessage } from "./diary-messages";
import { useDiaryWrite, type DiaryWrite } from "./use-diary-write";
import { useDraftPhotoUploads } from "./use-draft-photo-uploads";
import styles from "./scend-diary.module.css";

type ScendDiaryProps = {
  stampId: Stamp["id"];
  fragranceName: Stamp["fragrance"]["name"];
};

function withoutPhoto(draft: Draft, key: DraftPhoto["key"]) {
  return { ...draft, photos: draft.photos.filter((photo) => photo.key !== key) };
}

// Two frames, so React Aria's own focus restore for closing overlays and pressed buttons runs first.
function focusSoon(getElement: () => HTMLElement | null | undefined) {
  requestAnimationFrame(() => requestAnimationFrame(() => getElement()?.focus()));
}

export function ScendDiary({ stampId, fragranceName }: ScendDiaryProps) {
  const router = useRouter();
  const headingId = useId();
  const entries = useQuery(diaryEntriesQuery(stampId));
  const write = useDiaryWrite(stampId);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [editedEntry, setEditedEntry] = useState<Entry | null>(null);
  const [editDraft, setEditDraft] = useState(EMPTY_DRAFT);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<Entry["id"] | null>(null);
  const [leaveHref, setLeaveHref] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const newComposerRef = useRef<HTMLDivElement>(null);
  const editComposerRef = useRef<HTMLDivElement>(null);
  const editButtonRefs = useRef(new Map<Entry["id"], HTMLButtonElement>());
  const newPhotos = useDraftPhotoUploads(setDraft);
  const editPhotos = useDraftPhotoUploads(setEditDraft);
  const openComposerRef = editedEntry ? editComposerRef : newComposerRef;
  const openDraftKind = editedEntry ? "edit" : "new";
  const isDirty =
    hasContent(draft) || (editedEntry !== null && !isSameAsEntry(editDraft, editedEntry));

  useUnsavedChangesWarning(isDirty);
  useLeaveGuard((href) => {
    if (!isDirty) {
      return false;
    }

    setLeaveHref(href);

    return true;
  });

  function isWriting(kind: DiaryWrite["kind"], id?: Entry["id"]) {
    return (
      write.isPending &&
      write.variables.kind === kind &&
      (id === undefined || ("id" in write.variables && write.variables.id === id))
    );
  }

  function getErrorMessage(kind: DiaryWrite["kind"], id?: Entry["id"]) {
    const failed = write.variables;

    if (
      !write.error ||
      failed?.kind !== kind ||
      (id !== undefined && "id" in failed && failed.id !== id)
    ) {
      return null;
    }

    return getDiaryWriteMessage(write.error, failed);
  }

  function post() {
    write.mutate(
      { kind: "post", request: toWriteRequest(draft) },
      {
        onSuccess: () => {
          releasePreviews(draft.photos);
          setDraft(EMPTY_DRAFT);
          setAnnouncement("Entry posted");
          focusSoon(() => newComposerRef.current?.querySelector("textarea"));
        },
      },
    );
  }

  function startEditing(entry: Entry) {
    write.reset();
    setEditedEntry(entry);
    setEditDraft(draftFromEntry(entry));
  }

  function stopEditing(id: Entry["id"]) {
    releasePreviews(editDraft.photos);
    write.reset();
    setEditedEntry(null);
    setEditDraft(EMPTY_DRAFT);
    focusSoon(() => editButtonRefs.current.get(id));
  }

  function save() {
    if (!editedEntry) {
      return;
    }

    const { id } = editedEntry;

    write.mutate(
      { kind: "save", id, request: toWriteRequest(editDraft) },
      {
        onSuccess: () => {
          setAnnouncement("Changes saved");
          stopEditing(id);
        },
      },
    );
  }

  function askToDelete(id: Entry["id"]) {
    write.reset();
    setConfirmingDeleteId(id);
  }

  function cancelDelete() {
    setConfirmingDeleteId(null);
  }

  function confirmDelete(id: Entry["id"]) {
    write.mutate(
      { kind: "delete", id },
      {
        onSuccess: () => {
          setConfirmingDeleteId(null);
          setAnnouncement("Entry deleted");
          focusSoon(() => headingRef.current);
        },
      },
    );
  }

  function getDeletion(id: Entry["id"]): EntryDeletion | null {
    if (confirmingDeleteId !== id) {
      return null;
    }

    if (isWriting("delete", id)) {
      return { status: "pending" };
    }

    const message = getErrorMessage("delete", id);

    return message ? { status: "error", message } : { status: "confirming" };
  }

  function keepWriting() {
    setLeaveHref(null);
    focusSoon(() => openComposerRef.current?.querySelector("textarea"));
  }

  function discardAndLeave() {
    releasePreviews([...draft.photos, ...editDraft.photos]);
    setDraft(EMPTY_DRAFT);
    setEditedEntry(null);
    setEditDraft(EMPTY_DRAFT);
    setLeaveHref(null);
    router.push(leaveHref ?? COLLECTION_ROUTE);
  }

  function removeNewPhoto(key: DraftPhoto["key"]) {
    releasePreviews(draft.photos.filter((photo) => photo.key === key));
    setDraft((current) => withoutPhoto(current, key));
  }

  function removeEditedPhoto(key: DraftPhoto["key"]) {
    releasePreviews(editDraft.photos.filter((photo) => photo.key === key));
    setEditDraft((current) => withoutPhoto(current, key));
  }

  function setEditButtonRef(id: Entry["id"], element: HTMLButtonElement | null) {
    if (element) {
      editButtonRefs.current.set(id, element);
    } else {
      editButtonRefs.current.delete(id);
    }
  }

  function renderEntry(entry: Entry) {
    if (editedEntry?.id === entry.id) {
      return (
        <div className={styles.editing}>
          <DiaryEntryTop entry={entry} />
          <DiaryComposer
            ref={editComposerRef}
            mode="edit"
            label={`Edit entry from ${formatEntryDate(entry.createdAt)}`}
            placeholder="Write something, or keep a photo"
            draft={editDraft}
            isPending={isWriting("save", entry.id)}
            isLocked={write.isPending}
            errorMessage={getErrorMessage("save", entry.id)}
            autoFocus
            onTextChange={(text) => setEditDraft((current) => ({ ...current, text }))}
            onAddPhotos={(files) => void editPhotos.addPhotos(files)}
            onRemovePhoto={removeEditedPhoto}
            onRetryPhotos={() => editPhotos.retryFailedPhotos(editDraft.photos)}
            onSubmit={save}
            onCancel={() => stopEditing(entry.id)}
          />
        </div>
      );
    }

    return (
      <DiaryEntry
        entry={entry}
        deletion={getDeletion(entry.id)}
        isLocked={write.isPending || editedEntry !== null}
        editButtonRef={(element) => setEditButtonRef(entry.id, element)}
        onEdit={() => startEditing(entry)}
        onAskToDelete={() => askToDelete(entry.id)}
        onCancelDelete={cancelDelete}
        onConfirmDelete={() => confirmDelete(entry.id)}
      />
    );
  }

  return (
    <section className={styles.diary} aria-labelledby={headingId}>
      <h2 ref={headingRef} id={headingId} className={styles.title} tabIndex={-1}>
        Scend diary
      </h2>
      <DiaryComposer
        ref={newComposerRef}
        mode="new"
        label="New diary entry"
        placeholder={`Write about ${fragranceName}…`}
        draft={draft}
        isPending={isWriting("post")}
        isLocked={write.isPending}
        errorMessage={getErrorMessage("post")}
        onTextChange={(text) => setDraft((current) => ({ ...current, text }))}
        onAddPhotos={(files) => void newPhotos.addPhotos(files)}
        onRemovePhoto={removeNewPhoto}
        onRetryPhotos={() => newPhotos.retryFailedPhotos(draft.photos)}
        onSubmit={post}
      />
      <DiaryEntries
        status={entries.status}
        entries={entries.data?.items ?? []}
        onRetry={() => void entries.refetch()}
        renderEntry={renderEntry}
      />
      <VisuallyHidden role="status">{announcement}</VisuallyHidden>
      <DiscardEntryPopover
        triggerRef={openComposerRef}
        isOpen={leaveHref !== null}
        draftKind={openDraftKind}
        onKeepWriting={keepWriting}
        onDiscard={discardAndLeave}
      />
    </section>
  );
}
