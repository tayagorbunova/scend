import type { DiaryEntry as Entry } from "@scend/contracts";
import { useEffect, useRef, useState, type RefObject, type SetStateAction } from "react";
import { flushSync } from "react-dom";
import { draftFromEntry, isSameAsEntry, releasePreviews } from "../../helpers/drafts";
import type { Draft, DraftPhoto } from "../../types/draft";
import { transitionsFinished } from "./transitions";
import { useDraftPhotoUploads } from "./use-draft-photo-uploads";

type Edit = {
  entry: Entry;
  draft: Draft;
  phase: "opening" | "open" | "closing";
};

type EntryEditingOptions = {
  composerRef: RefObject<HTMLElement | null>;
  onStart: () => void;
  onClosed: (entry: Entry) => void;
};

export function useEntryEditing({ composerRef, onStart, onClosed }: EntryEditingOptions) {
  const [edit, setEdit] = useState<Edit | null>(null);
  const [switchTarget, setSwitchTarget] = useState<Entry | null>(null);
  const latestEdit = useRef<Edit | null>(null);
  const nextEntry = useRef<Entry | null>(null);
  const editedId = edit?.entry.id;
  const isChanged =
    edit !== null && edit.phase !== "closing" && !isSameAsEntry(edit.draft, edit.entry);

  function setDraft(update: SetStateAction<Draft>) {
    setEdit((current) => {
      if (!current || current.entry.id !== editedId) {
        return current;
      }

      return { ...current, draft: typeof update === "function" ? update(current.draft) : update };
    });
  }

  const photos = useDraftPhotoUploads(setDraft);

  useEffect(() => {
    latestEdit.current = edit;
  }, [edit]);

  useEffect(() => {
    if (edit?.phase !== "opening") {
      return;
    }

    const frame = requestAnimationFrame(() =>
      setEdit((current) => current && { ...current, phase: "open" }),
    );

    return () => cancelAnimationFrame(frame);
  }, [edit?.phase, editedId]);

  function open(entry: Entry) {
    onStart();
    setEdit({ entry, draft: draftFromEntry(entry), phase: "opening" });
  }

  function finishClosing() {
    const closed = latestEdit.current;
    const next = nextEntry.current;

    nextEntry.current = null;

    if (closed) {
      releasePreviews(closed.draft.photos);
    }

    if (next) {
      open(next);
    } else {
      flushSync(() => setEdit(null));

      if (closed) {
        onClosed(closed.entry);
      }
    }
  }

  async function close() {
    setEdit((current) => current && { ...current, phase: "closing" });
    await transitionsFinished(composerRef.current);
    finishClosing();
  }

  function request(entry: Entry) {
    if (!edit) {
      open(entry);
    } else if (edit.phase === "closing") {
      nextEntry.current = entry;
    } else if (isChanged) {
      setSwitchTarget(entry);
    } else {
      nextEntry.current = entry;
      void close();
    }
  }

  function discardAndSwitch() {
    if (switchTarget) {
      nextEntry.current = switchTarget;
      void close();
    }

    setSwitchTarget(null);
  }

  function removePhoto(key: DraftPhoto["key"]) {
    if (edit) {
      releasePreviews(edit.draft.photos.filter((photo) => photo.key === key));
    }

    setDraft((current) => ({
      ...current,
      photos: current.photos.filter((photo) => photo.key !== key),
    }));
  }

  function discard() {
    if (edit) {
      releasePreviews(edit.draft.photos);
    }

    nextEntry.current = null;
    setSwitchTarget(null);
    setEdit(null);
  }

  return {
    edit,
    isChanged,
    switchTarget,
    setText: (text: string) => setDraft((current) => ({ ...current, text })),
    addPhotos: (files: File[]) => void photos.addPhotos(files),
    retryPhotos: () => edit && photos.retryFailedPhotos(edit.draft.photos),
    removePhoto,
    request,
    close: () => void close(),
    discardAndSwitch,
    keepEditing: () => setSwitchTarget(null),
    discard,
  };
}
