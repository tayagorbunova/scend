"use client";

import { useEffect, useId, useRef, type KeyboardEvent, type Ref } from "react";
import { FOLDER_NAME_MAX_LENGTH } from "@scend/contracts";
import { Button } from "@/ui/button";
import { HuePicker } from "@/ui/hue-picker";
import { InfoIcon } from "@/ui/icons";
import { countStamps } from "../../helpers/count-stamps";
import { toPastel } from "../../helpers/to-pastel";
import headerStyles from "../../styles/folder-header.module.css";
import styles from "./making-header.module.css";

const IME_KEY_CODE = 229;

const COLOR_PRESETS = [
  { id: "#ffffff", label: "White" },
  { id: "#808080", label: "Grey" },
];

export type MakingNote =
  | { kind: "empty-name" }
  | { kind: "name-in-use"; name: string }
  | { kind: "save-failed"; message: string };

type MakingHeaderProps = {
  nameRef: Ref<HTMLInputElement>;
  name: string;
  color: string;
  total: number;
  isNew: boolean;
  note: MakingNote | null;
  leaveQuestion: string | null;
  isSaving: boolean;
  onNameChange: (name: string) => void;
  onColorChange: (color: string) => void;
  onFinish: () => void;
  onCancel: () => void;
  onDiscard: () => void;
  onKeepEditing: () => void;
};

type NoteTextProps = {
  note: MakingNote;
};

function NoteText({ note }: NoteTextProps) {
  if (note.kind === "empty-name") {
    return "Give the folder a name.";
  }

  if (note.kind === "save-failed") {
    return note.message;
  }

  return (
    <>
      <span className={styles.noteIcon}>
        <InfoIcon />
      </span>
      You already have a folder called “{note.name}”
    </>
  );
}

export function MakingHeader({
  nameRef,
  name,
  color,
  total,
  isNew,
  note,
  leaveQuestion,
  isSaving,
  onNameChange,
  onColorChange,
  onFinish,
  onCancel,
  onDiscard,
  onKeepEditing,
}: MakingHeaderProps) {
  const noteId = useId();
  const questionId = useId();
  const keepEditingRef = useRef<HTMLButtonElement>(null);
  const isAsking = leaveQuestion !== null;
  const isError = note?.kind === "empty-name" || note?.kind === "save-failed";
  const finishLabel = isNew ? "Create" : "Save";
  const noteKind = isError ? "error" : "hint";
  const describedBy = note ? noteId : undefined;

  useEffect(() => {
    if (isAsking) {
      keepEditingRef.current?.focus();
    }
  }, [isAsking]);

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || event.keyCode === IME_KEY_CODE) {
      return;
    }

    if (event.key === "Enter") {
      onFinish();
    }

    if (event.key === "Escape") {
      onCancel();
    }
  }

  let row = (
    <>
      <div className={styles.meta}>
        <HuePicker
          label="Folder colour"
          value={color}
          presets={COLOR_PRESETS}
          toSwatchColor={toPastel}
          isDisabled={isSaving}
          onChange={onColorChange}
        />
        <span className={headerStyles.count}>{countStamps(total)}</span>
      </div>
      <div className={headerStyles.actions}>
        <Button variant="quiet-accent" isPending={isSaving} onPress={onFinish}>
          {finishLabel}
        </Button>
        <Button variant="quiet" isDisabled={isSaving} onPress={onCancel}>
          Cancel
        </Button>
      </div>
    </>
  );

  if (isAsking) {
    row = (
      <>
        <p id={questionId} className={headerStyles.question}>
          {leaveQuestion}
        </p>
        <div className={headerStyles.actions}>
          <Button variant="quiet-danger" onPress={onDiscard}>
            Discard
          </Button>
          <Button
            ref={keepEditingRef}
            variant="quiet"
            aria-describedby={questionId}
            onPress={onKeepEditing}
          >
            Keep editing
          </Button>
        </div>
      </>
    );
  }

  return (
    <div className={headerStyles.header}>
      <input
        ref={nameRef}
        className={`${headerStyles.title} ${styles.name}`}
        aria-label="Folder name"
        aria-invalid={note?.kind === "empty-name" || undefined}
        aria-describedby={describedBy}
        placeholder="Name"
        value={name}
        maxLength={FOLDER_NAME_MAX_LENGTH}
        readOnly={isSaving}
        onChange={(event) => onNameChange(event.target.value)}
        onKeyDown={handleKeyDown}
      />
      <p id={noteId} className={styles.note} data-kind={noteKind} role="status">
        {note && <NoteText note={note} />}
      </p>
      <div className={headerStyles.row}>{row}</div>
    </div>
  );
}
