"use client";

import type { Folder, FolderSummary, Stamp, StampList, WriteFolderRequest } from "@scend/contracts";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getApiErrorMessage } from "@/lib/api/get-api-error-message";
import { useRequestFocusAfterNavigation } from "@/lib/focus-after-navigation";
import { useLeaveGuard } from "@/lib/leave-guard/leave-guard";
import { useNavigate } from "@/lib/navigation/use-navigate";
import { usePageHref } from "@/lib/panel/use-panel";
import { useUnsavedChangesWarning } from "@/lib/leave-guard/use-unsaved-changes-warning";
import { COLLECTION_ROUTE } from "@/lib/routes";
import { searchStamps } from "@/lib/search-stamps";
import { SearchField } from "@/ui/search-field";
import { createFolder, updateFolder } from "../../helpers/folders-api";
import { getFolderHref } from "../../helpers/get-folder-href";
import { FOLDER_TITLE_FOCUS } from "../folder-header/folder-header";
import { FOLDER_TRANSITION, MAKING_TRANSITION } from "../folder-transition/folder-transition";
import { MakingHeader, type MakingNote } from "../making-header/making-header";
import { NEW_FOLDER_FOCUS } from "../new-folder-link/new-folder-link";
import { PickGrid } from "../pick-grid/pick-grid";
import { Shelf } from "../shelf/shelf";
import styles from "./folder-form.module.css";

const NEW_FOLDER_COLOR = "#ffffff";
const ENVELOPE_STAMP_COUNT = 6;
const SAVE_ERROR_MESSAGES = {
  FOLDER_NOT_FOUND: "This folder was deleted.",
  FOLDER_STAMP_UNAVAILABLE:
    "Some of these stamps are no longer in your collection. Please try again.",
};
const SAVE_FAILED_MESSAGE = "Couldn't save the folder. Please try again.";

export type FolderFormTarget =
  { kind: "new" } | { kind: "edit"; folder: Folder; latestStampIds: Stamp["id"][] };

type FolderFormProps = {
  target: FolderFormTarget;
  savedStamps: Stamp[];
  drafts: StampList;
  folders: FolderSummary[];
};

function getInitialPickedIds(target: FolderFormTarget) {
  if (target.kind === "new") {
    return [];
  }

  const folderStampIds = target.folder.stamps.map((stamp) => stamp.id);
  const latest = target.latestStampIds.filter((id) => folderStampIds.includes(id));

  return [...latest, ...folderStampIds.filter((id) => !latest.includes(id))];
}

function isSameName(a: string, b: string) {
  return a.trim().toLocaleLowerCase() === b.trim().toLocaleLowerCase();
}

function hasSameStamps(pickedIds: Stamp["id"][], folder: Folder) {
  return (
    pickedIds.length === folder.stamps.length &&
    folder.stamps.every((stamp) => pickedIds.includes(stamp.id))
  );
}

export function FolderForm({ target, savedStamps, drafts, folders }: FolderFormProps) {
  const router = useRouter();
  const navigate = useNavigate();
  const pageHref = usePageHref();
  const nameRef = useRef<HTMLInputElement>(null);
  const requestFocus = useRequestFocusAfterNavigation();
  const savedFolder = target.kind === "edit" ? target.folder : null;
  const [name, setName] = useState(savedFolder?.name ?? "");
  const [color, setColor] = useState(savedFolder?.color ?? NEW_FOLDER_COLOR);
  const [pickedIds, setPickedIds] = useState(() => getInitialPickedIds(target));
  const [query, setQuery] = useState("");
  const [isEmptyNameShown, setEmptyNameShown] = useState(false);
  const [leaveHref, setLeaveHref] = useState<string | null>(null);

  function writeFolder(request: WriteFolderRequest) {
    if (target.kind === "edit") {
      return updateFolder(target.folder.id, request);
    }

    return createFolder(request);
  }

  function openSavedFolder(folder: Folder) {
    const transitionType = target.kind === "new" ? FOLDER_TRANSITION : MAKING_TRANSITION;

    requestFocus(FOLDER_TITLE_FOCUS);

    navigate(pageHref(getFolderHref(folder.id)), { transitionTypes: [transitionType] });
    router.refresh();
  }

  const save = useMutation({ mutationFn: writeFolder, onSuccess: openSavedFolder });
  const isLocked = save.isPending || save.isSuccess;
  const trimmedName = name.trim();
  let hasChanges = trimmedName !== "" || pickedIds.length > 0 || color !== NEW_FOLDER_COLOR;

  if (savedFolder) {
    hasChanges =
      name !== savedFolder.name ||
      color !== savedFolder.color ||
      !hasSameStamps(pickedIds, savedFolder);
  }

  const usedName = folders.find(
    (folder) => folder.id !== savedFolder?.id && isSameName(folder.name, name),
  )?.name;
  let note: MakingNote | null = null;

  if (isEmptyNameShown && !trimmedName) {
    note = { kind: "empty-name" };
  } else if (save.isError) {
    note = {
      kind: "save-failed",
      message: getApiErrorMessage(save.error, SAVE_ERROR_MESSAGES, SAVE_FAILED_MESSAGE),
    };
  } else if (trimmedName && usedName) {
    note = { kind: "name-in-use", name: usedName };
  }

  let leaveQuestion: string | null = null;

  if (leaveHref) {
    leaveQuestion = savedFolder
      ? `Discard your changes to “${savedFolder.name}”?`
      : "Discard this new folder?";
  }

  const initialPickedIds = getInitialPickedIds(target);
  const stampsById = new Map(savedStamps.map((stamp) => [stamp.id, stamp]));
  const newlyPicked = savedStamps.filter(
    (stamp) => pickedIds.includes(stamp.id) && !initialPickedIds.includes(stamp.id),
  );
  const stillPicked = initialPickedIds
    .filter((id) => pickedIds.includes(id))
    .flatMap((id) => stampsById.get(id) ?? []);
  const envelopeStamps = [...newlyPicked, ...stillPicked].slice(0, ENVELOPE_STAMP_COUNT);
  const shownStamps = query.trim() ? searchStamps(savedStamps, query.trim()) : savedStamps;

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  useUnsavedChangesWarning(hasChanges && !isLocked);

  useLeaveGuard("page", (href) => {
    if (!hasChanges || isLocked) {
      return false;
    }

    setLeaveHref(href);

    return true;
  });

  function finish() {
    if (isLocked) {
      return;
    }

    if (!trimmedName) {
      setEmptyNameShown(true);
      nameRef.current?.focus();
      return;
    }

    save.mutate({ name: trimmedName, color, stampIds: pickedIds });
  }

  function cancel() {
    if (isLocked) {
      return;
    }

    let href = COLLECTION_ROUTE;

    requestFocus(NEW_FOLDER_FOCUS);

    if (savedFolder) {
      href = getFolderHref(savedFolder.id);
      requestFocus(FOLDER_TITLE_FOCUS);
    }

    navigate(pageHref(href), { transitionTypes: [MAKING_TRANSITION] });
  }

  function discard() {
    if (leaveHref) {
      navigate(leaveHref, { transitionTypes: [MAKING_TRANSITION] });
    }
  }

  function keepEditing() {
    setLeaveHref(null);
    nameRef.current?.focus();
  }

  function togglePick(id: Stamp["id"]) {
    setPickedIds((current) =>
      current.includes(id) ? current.filter((picked) => picked !== id) : [...current, id],
    );
  }

  return (
    <>
      <Shelf
        drafts={drafts}
        folders={folders}
        making={{
          folderId: savedFolder?.id ?? null,
          name,
          color,
          stamps: envelopeStamps,
          total: pickedIds.length,
        }}
      />
      <MakingHeader
        nameRef={nameRef}
        name={name}
        color={color}
        total={pickedIds.length}
        isNew={target.kind === "new"}
        note={note}
        leaveQuestion={leaveQuestion}
        isSaving={isLocked}
        onNameChange={setName}
        onColorChange={setColor}
        onFinish={finish}
        onCancel={cancel}
        onDiscard={discard}
        onKeepEditing={keepEditing}
      />
      <div className={styles.intro}>
        <SearchField
          label="Search your collection"
          placeholder="Search"
          value={query}
          onChange={setQuery}
        />
        <p className={styles.hint}>Pick the stamps for this folder.</p>
      </div>
      <PickGrid
        stamps={shownStamps}
        query={query}
        pickedIds={pickedIds}
        isDisabled={isLocked}
        onToggle={togglePick}
      />
    </>
  );
}
