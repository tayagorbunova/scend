import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import type { Values } from "../types";
import { InfoIcon } from "@/ui/icons";
import { FolderColour } from "./colour-control";
import type { Pastel } from "./folder-tints";
import { NAME_MAX_LENGTH, type Making } from "./making";
import type { Folder } from "./mock-folders";
import "./folder-controls.css";

type ActionsProps = {
  folder: Folder;
  isConfirming: boolean;
  onEdit: () => void;
  onAskDelete: () => void;
  onDelete: () => void;
  onKeep: () => void;
};

function countLabel(count: number) {
  return count === 1 ? "1 stamp" : `${count} stamps`;
}

function getTitleStyle(values: Values) {
  return { "--fc-title-size": `${values.titleSize}rem` } as CSSProperties;
}

function Actions({ isConfirming, onEdit, onAskDelete, onDelete, onKeep }: Omit<ActionsProps, "folder">) {
  if (isConfirming) {
    return (
      <span className="fc-actions">
        <button type="button" className="fc-button" data-danger onClick={onDelete}>
          Delete
        </button>
        <button type="button" className="fc-button" onClick={onKeep}>
          Keep
        </button>
      </span>
    );
  }

  return (
    <span className="fc-actions">
      <button type="button" className="fc-button" onClick={onEdit}>
        Edit
      </button>
      <button type="button" className="fc-button" onClick={onAskDelete}>
        Delete
      </button>
    </span>
  );
}

function ConfirmText({ folder }: { folder: Folder }) {
  return (
    <span className="fc-confirm" role="status">
      Delete “{folder.name}”? Its stamps stay in your collection.
    </span>
  );
}

// The folder's name as a title above the grid, with its count and actions.
export function FolderHeader({ values, ...props }: ActionsProps & { values: Values }) {
  return (
    <div className="fc-header" style={getTitleStyle(values)}>
      <h2 className="fc-title">{props.folder.name}</h2>
      <div className="fc-header-row">
        {props.isConfirming ? <ConfirmText folder={props.folder} /> : <span className="fc-count">{countLabel(props.folder.stamps.length)}</span>}
        <Actions {...props} />
      </div>
    </div>
  );
}

// Drafts gets the same title and count as your folders, without Edit or Delete.
export function DraftsHeader({ count, values }: { count: number; values: Values }) {
  return (
    <div className="fc-header" style={getTitleStyle(values)}>
      <h2 className="fc-title">Drafts</h2>
      <div className="fc-header-row">
        <span className="fc-count">{countLabel(count)}</span>
      </div>
    </div>
  );
}

type MakingHeaderProps = {
  making: Making;
  values: Values;
  pastel: Pastel;
  // Seeds for the lab's states.
  isColourOpen?: boolean;
  isEmptyErrorShown?: boolean;
  // The other folders' names, for the same-name hint.
  otherNames: string[];
  // Set when the person tried to leave with unsaved changes.
  leaveQuestion: string | null;
  onDiscard: () => void;
  onKeep: () => void;
  onName: (name: string) => void;
  onColour: (colour: string) => void;
  onCancel: () => void;
  onFinish: () => void;
};

function sameName(a: string, b: string) {
  return a.trim().toLocaleLowerCase() === b.trim().toLocaleLowerCase();
}

// Making or editing a folder: the title becomes its name field, and the header holds Create (or Save) and Cancel.
// Create and Save always work: an empty name shows an error, and a name already used shows a hint but is allowed.
export function MakingHeader({
  making,
  values,
  pastel,
  isColourOpen = false,
  isEmptyErrorShown = false,
  otherNames,
  leaveQuestion,
  onDiscard,
  onKeep,
  onName,
  onColour,
  onCancel,
  onFinish,
}: MakingHeaderProps) {
  const [isEmptyShown, setEmptyShown] = useState(isEmptyErrorShown);
  const inputRef = useRef<HTMLInputElement>(null);
  const keepRef = useRef<HTMLButtonElement>(null);
  const isAsking = leaveQuestion !== null;

  // The question takes focus, so a keyboard user answers it straight away; keeping on returns to the name.
  useEffect(() => {
    if (isAsking) {
      keepRef.current?.focus();
    }
  }, [isAsking]);

  function keep() {
    onKeep();
    inputRef.current?.focus();
  }
  const noteId = useId();
  const isNamed = making.name.trim() !== "";
  const isEmptyError = isEmptyShown && !isNamed;
  const usedName = isNamed ? otherNames.find((name) => sameName(name, making.name)) : undefined;

  function finish() {
    if (!isNamed) {
      setEmptyShown(true);
      inputRef.current?.focus();
      return;
    }

    onFinish();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      finish();
    }

    if (event.key === "Escape") {
      onCancel();
    }
  }

  return (
    <div className="fc-header" style={getTitleStyle(values)}>
      <input
        ref={inputRef}
        className="fc-title fc-title-input"
        aria-label="Folder name"
        aria-invalid={isEmptyError || undefined}
        aria-describedby={isEmptyError || usedName ? noteId : undefined}
        placeholder="Name"
        value={making.name}
        maxLength={NAME_MAX_LENGTH}
        autoFocus
        onChange={(event) => onName(event.target.value)}
        onKeyDown={handleKeyDown}
      />
      <p id={noteId} className="fc-note" data-kind={isEmptyError ? "error" : "hint"} role="status">
        {isEmptyError ? "Give the folder a name." : null}
        {!isEmptyError && usedName ? (
          <>
            <span className="fc-note-icon">
              <InfoIcon />
            </span>
            You already have a folder called “{usedName}”
          </>
        ) : null}
      </p>
      {/* Leaving with unsaved changes asks here first, like Delete does. */}
      {leaveQuestion ? (
        <div className="fc-header-row">
          <span className="fc-confirm" role="status">
            {leaveQuestion}
          </span>
          <span className="fc-actions">
            <button type="button" className="fc-button" data-danger onClick={onDiscard}>
              Discard
            </button>
            <button ref={keepRef} type="button" className="fc-button" onClick={keep}>
              Keep editing
            </button>
          </span>
        </div>
      ) : (
        <div className="fc-header-row">
          <span className="fc-meta">
            <FolderColour value={making.colour} pastel={pastel} defaultOpen={isColourOpen} onChange={onColour} />
            <span className="fc-count">{countLabel(making.picked.length)}</span>
          </span>
          <span className="fc-actions">
            <button type="button" className="fc-button" data-primary onClick={finish}>
              {making.editing ? "Save" : "Create"}
            </button>
            <button type="button" className="fc-button" onClick={onCancel}>
              Cancel
            </button>
          </span>
        </div>
      )}
    </div>
  );
}
