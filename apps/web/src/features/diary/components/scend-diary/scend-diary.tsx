"use client";

import type { DiaryEntry as Entry, Stamp } from "@scend/contracts";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useLeaveGuard } from "@/lib/leave-guard/leave-guard";
import { useNavigate } from "@/lib/navigation/use-navigate";
import { stampQuery } from "@/lib/stamps/stamp-queries";
import { useUnsavedChangesWarning } from "@/lib/leave-guard/use-unsaved-changes-warning";
import { VisuallyHidden } from "@/ui/visually-hidden";
import { diaryEntriesQuery } from "../../helpers/diary-entries-query";
import { EMPTY_DRAFT, hasContent, releasePreviews, toWriteRequest } from "../../helpers/drafts";
import type { DraftPhoto } from "../../types/draft";
import { DiaryComposer } from "../diary-composer/diary-composer";
import { DiaryEntries } from "../diary-entries/diary-entries";
import { DiaryEntry, DiaryEntryTop, type EntryDeletion } from "../diary-entry/diary-entry";
import { formatEntryDate } from "../diary-entry/format-entry-date";
import { DiscardEntryPopover } from "../discard-entry-popover/discard-entry-popover";
import { afterTwoFrames } from "./transitions";
import { getDiaryWriteMessage } from "./diary-messages";
import { useDiaryWrite, type DiaryWrite } from "./use-diary-write";
import { useDraftPhotoUploads } from "./use-draft-photo-uploads";
import { useEntryEditing } from "./use-entry-editing";
import styles from "./scend-diary.module.css";

type ScendDiaryProps = {
  stampId: Stamp["id"];
};

function updateThenFocus(update: () => void, getElement: () => HTMLElement | null | undefined) {
  flushSync(update);
  getElement()?.focus();
}

export function ScendDiary({ stampId }: ScendDiaryProps) {
  const navigate = useNavigate();
  const fragranceName = useSuspenseQuery(stampQuery(stampId)).data.fragrance.name;
  const headingId = useId();
  const entries = useQuery(diaryEntriesQuery(stampId));
  const write = useDiaryWrite(stampId);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<Entry["id"] | null>(null);
  const [leaveHref, setLeaveHref] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const newComposerRef = useRef<HTMLDivElement>(null);
  const editComposerRef = useRef<HTMLDivElement>(null);
  const editingRef = useRef<HTMLDivElement>(null);
  const editButtonRefs = useRef(new Map<Entry["id"], HTMLButtonElement>());
  const newPhotos = useDraftPhotoUploads(setDraft);
  const editing = useEntryEditing({
    composerRef: editComposerRef,
    onStart: write.reset,
    onClosed: (entry) => editButtonRefs.current.get(entry.id)?.focus(),
  });
  const isDirty = hasContent(draft) || editing.isChanged;
  const leaveDraftKind = editing.isChanged ? "edit" : "new";
  const leaveComposerRef = editing.isChanged ? editComposerRef : newComposerRef;

  const editedId = editing.edit?.entry.id;

  useEffect(() => {
    if (!editedId) {
      return;
    }

    let isCurrent = true;

    void afterTwoFrames().then(() => {
      const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

      if (isCurrent) {
        editingRef.current?.scrollIntoView({ block: "nearest", behavior });
      }
    });

    return () => {
      isCurrent = false;
    };
  }, [editedId]);

  useUnsavedChangesWarning(isDirty);
  useLeaveGuard("panel", (href) => {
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
          updateThenFocus(
            () => {
              setDraft(EMPTY_DRAFT);
              setAnnouncement("Entry posted");
            },
            () => newComposerRef.current?.querySelector("textarea"),
          );
        },
      },
    );
  }

  function save() {
    if (!editing.edit) {
      return;
    }

    write.mutate(
      { kind: "save", id: editing.edit.entry.id, request: toWriteRequest(editing.edit.draft) },
      {
        onSuccess: () => {
          setAnnouncement("Changes saved");
          editing.close();
        },
      },
    );
  }

  function keepEditing() {
    updateThenFocus(editing.keepEditing, () => editComposerRef.current?.querySelector("textarea"));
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
          updateThenFocus(
            () => {
              setConfirmingDeleteId(null);
              setAnnouncement("Entry deleted");
            },
            () => headingRef.current,
          );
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
    updateThenFocus(
      () => setLeaveHref(null),
      () => leaveComposerRef.current?.querySelector("textarea"),
    );
  }

  function discardAndLeave() {
    releasePreviews(draft.photos);
    setDraft(EMPTY_DRAFT);
    editing.discard();
    setLeaveHref(null);

    if (leaveHref) {
      navigate(leaveHref);
    }
  }

  function removeNewPhoto(key: DraftPhoto["key"]) {
    releasePreviews(draft.photos.filter((photo) => photo.key === key));
    setDraft((current) => ({
      ...current,
      photos: current.photos.filter((photo) => photo.key !== key),
    }));
  }

  function setEditButtonRef(id: Entry["id"], element: HTMLButtonElement | null) {
    if (element) {
      editButtonRefs.current.set(id, element);
    } else {
      editButtonRefs.current.delete(id);
    }
  }

  function renderEntry(entry: Entry) {
    if (editing.edit?.entry.id === entry.id) {
      return (
        <div ref={editingRef} className={styles.editing}>
          <DiaryEntryTop entry={entry} />
          <DiaryComposer
            ref={editComposerRef}
            mode="edit"
            isOpen={editing.edit.phase === "open"}
            label={`Edit entry from ${formatEntryDate(entry.createdAt)}`}
            placeholder="Write something, or keep a photo"
            draft={editing.edit.draft}
            isPending={isWriting("save", entry.id)}
            isLocked={write.isPending}
            errorMessage={getErrorMessage("save", entry.id)}
            autoFocus
            onTextChange={editing.setText}
            onAddPhotos={editing.addPhotos}
            onRemovePhoto={editing.removePhoto}
            onRetryPhotos={editing.retryPhotos}
            onSubmit={save}
            onCancel={editing.close}
          />
        </div>
      );
    }

    return (
      <DiaryEntry
        entry={entry}
        deletion={getDeletion(entry.id)}
        isLocked={write.isPending}
        editButtonRef={(element) => setEditButtonRef(entry.id, element)}
        onEdit={() => editing.request(entry)}
        onAskToDelete={() => askToDelete(entry.id)}
        onCancelDelete={cancelDelete}
        onConfirmDelete={() => confirmDelete(entry.id)}
      />
    );
  }

  return (
    <section className={styles.diary} aria-labelledby={headingId}>
      <VisuallyHidden elementType="h2" ref={headingRef} id={headingId} tabIndex={-1}>
        Scend diary
      </VisuallyHidden>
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
        editing={
          editing.edit && { id: editing.edit.entry.id, isOpen: editing.edit.phase === "open" }
        }
        renderEntry={renderEntry}
      />
      <VisuallyHidden role="status">{announcement}</VisuallyHidden>
      <DiscardEntryPopover
        triggerRef={leaveComposerRef}
        isOpen={leaveHref !== null}
        draftKind={leaveDraftKind}
        onKeep={keepWriting}
        onDiscard={discardAndLeave}
      />
      <DiscardEntryPopover
        triggerRef={editComposerRef}
        isOpen={editing.switchTarget !== null}
        draftKind="edit"
        onKeep={keepEditing}
        onDiscard={editing.discardAndSwitch}
      />
    </section>
  );
}
