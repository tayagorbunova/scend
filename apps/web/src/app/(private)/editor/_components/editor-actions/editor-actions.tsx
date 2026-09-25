"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { StampDesign, StampStatus } from "@scend/contracts";
import { Button } from "@/ui/button";
import { ButtonLink } from "@/ui/button-link";
import { Message } from "@/ui/message";
import { useStampEditorStore } from "../stamp-editor/store";
import type { EditedStamp } from "../types";
import { UnsavedChangesDialog } from "./components";
import { useSaveStamp, useUnsavedChangesWarning } from "./hooks";
import { isSameDesign } from "./is-same-design";
import styles from "./editor-actions.module.css";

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
    <div className={styles.actions}>
      <ButtonLink variant="secondary" href="/collection" onNavigate={handleBackNavigate}>
        Back to collection
      </ButtonLink>
      <Button variant="secondary" isPending={isSaving} onPress={() => saveStamp("draft")}>
        Save as draft
      </Button>
      <Button isPending={isSaving} onPress={() => saveStamp("saved")}>
        Save
      </Button>
      <Message kind="status">{isSaving && "Saving…"}</Message>
      {saveState.status === "error" && <Message kind="alert">{saveState.message}</Message>}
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
