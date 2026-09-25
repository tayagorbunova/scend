"use client";

import Link from "next/link";
import type { EditedStamp } from "../types";
import styles from "./editor-actions.module.css";
import { useSaveStamp } from "./hooks";

type EditorActionsProps = {
  editedStamp: EditedStamp;
};

export default function EditorActions({ editedStamp }: EditorActionsProps) {
  const { saveState, saveStamp } = useSaveStamp(editedStamp);

  const isSaving = saveState.status === "saving";

  return (
    <div>
      <Link href="/collection">Back to collection</Link>
      <button
        type="button"
        className={styles.action}
        aria-disabled={isSaving}
        onClick={() => saveStamp("saved")}
      >
        Save
      </button>
      <button
        type="button"
        className={styles.action}
        aria-disabled={isSaving}
        onClick={() => saveStamp("draft")}
      >
        Save as draft
      </button>
      <p role="status">{isSaving && "Saving…"}</p>
      {saveState.status === "error" && <p role="alert">{saveState.message}</p>}
    </div>
  );
}
