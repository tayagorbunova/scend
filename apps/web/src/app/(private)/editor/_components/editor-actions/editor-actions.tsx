"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { StampDesign, StampStatus } from "@scend/contracts";
import { useStampEditorStore } from "../stamp-editor/store";
import type { EditedStamp } from "../types";
import { UnsavedChangesDialog } from "./components";
import { useSaveStamp, useUnsavedChangesWarning } from "./hooks";
import { isSameDesign } from "./is-same-design";

type EditorActionsProps = {
  editedStamp: EditedStamp;
  initialDesign: StampDesign;
};

type NavigationEvent = {
  preventDefault: () => void;
};

export default function EditorActions({ editedStamp, initialDesign }: EditorActionsProps) {
  const design = useStampEditorStore((state) => state.stamp);
  const isEditingText = useStampEditorStore((state) => state.editingTextId !== null);
  const router = useRouter();

  const { saveState, saveStamp } = useSaveStamp(editedStamp);

  const [isUnsavedChangesDialogOpen, setIsUnsavedChangesDialogOpen] = useState(false);

  const hasUnsavedChanges = !isSameDesign(design, initialDesign);
  const isSaving = saveState.status === "saving";
  const isSavedStamp = editedStamp.kind === "existing" && editedStamp.status === "saved";

  let dialogSaveStatus: StampStatus = "draft";
  let dialogSaveLabel = "Save as draft";

  if (isSavedStamp) {
    dialogSaveStatus = "saved";
    dialogSaveLabel = "Save changes";
  }

  useUnsavedChangesWarning(hasUnsavedChanges || isEditingText);

  function handleBackNavigate(event: NavigationEvent) {
    if (!hasUnsavedChanges) {
      return;
    }

    event.preventDefault();
    setIsUnsavedChangesDialogOpen(true);
  }

  return (
    <div>
      <Link href="/collection" onNavigate={handleBackNavigate}>
        Back to collection
      </Link>
      <button type="button" aria-disabled={isSaving} onClick={() => saveStamp("saved")}>
        Save
      </button>
      <button type="button" aria-disabled={isSaving} onClick={() => saveStamp("draft")}>
        Save as draft
      </button>
      <p role="status">{isSaving && "Saving…"}</p>
      {saveState.status === "error" && <p role="alert">{saveState.message}</p>}
      <UnsavedChangesDialog
        open={isUnsavedChangesDialogOpen}
        saveLabel={dialogSaveLabel}
        saveState={saveState}
        onKeepEditing={() => setIsUnsavedChangesDialogOpen(false)}
        onDiscard={() => router.push("/collection")}
        onSave={() => saveStamp(dialogSaveStatus)}
      />
    </div>
  );
}
