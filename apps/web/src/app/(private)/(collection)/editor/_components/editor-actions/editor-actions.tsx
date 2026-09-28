"use client";

import { useRef, useState, type ComponentProps } from "react";
import { useRouter } from "next/navigation";
import type { StampDesign, StampStatus } from "@scend/contracts";
import { IconButton } from "@/ui/icon-button";
import { IconButtonLink } from "@/ui/icon-button-link";
import { Message } from "@/ui/message";
import { useLeaveGuard } from "../../../_components/leave-guard";
import type { StampEditorHandle } from "../stamp-editor/stamp-editor";
import { useStampEditorStore } from "../stamp-editor/store";
import type { EditedStamp } from "../types";
import { UnsavedChangesPanel } from "./components";
import { useSaveStamp, useUnsavedChangesWarning } from "./hooks";
import { isSameDesign } from "./is-same-design";
import styles from "./editor-actions.module.css";

const COLLECTION_HREF = "/collection";

type EditorActionsProps = {
  editedStamp: EditedStamp;
  initialDesign: StampDesign;
  exportPicture: StampEditorHandle["exportPicture"];
};

type NavigateEvent = Parameters<
  NonNullable<ComponentProps<typeof IconButtonLink>["onNavigate"]>
>[0];

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 12.5l4.5 4.5L19 7.5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function EditorActions({
  editedStamp,
  initialDesign,
  exportPicture,
}: EditorActionsProps) {
  const design = useStampEditorStore((state) => state.stamp);
  const isEditingText = useStampEditorStore((state) => state.editingTextId !== null);
  const isUploadingPhoto = useStampEditorStore((state) => state.photoUpload.status === "uploading");
  const router = useRouter();

  const saveButtonRef = useRef<HTMLButtonElement>(null);

  const { saveState, saveStamp } = useSaveStamp(editedStamp, exportPicture);

  const [leaveTarget, setLeaveTarget] = useState<string | null>(null);

  const hasUnsavedChanges = !isSameDesign(design, initialDesign);
  const isSaving = saveState.status === "saving";
  const isSavedStamp = editedStamp.kind === "existing" && editedStamp.status === "saved";
  const isLeaving = leaveTarget !== null;

  let leaveSaveStatus: StampStatus = "draft";
  let leaveSaveLabel = "Save as draft";

  if (isSavedStamp) {
    leaveSaveStatus = "saved";
    leaveSaveLabel = "Save changes";
  }

  useUnsavedChangesWarning(hasUnsavedChanges || isEditingText);

  function requestLeave(href: string) {
    if (!hasUnsavedChanges) {
      return false;
    }

    setLeaveTarget(href);
    return true;
  }

  useLeaveGuard(requestLeave);

  function handleCloseNavigate(event: NavigateEvent) {
    if (requestLeave(COLLECTION_HREF)) {
      event.preventDefault();
    }
  }

  function handleDiscard() {
    if (leaveTarget) {
      router.push(leaveTarget);
    }
  }

  function handleSaveAndLeave() {
    if (leaveTarget) {
      saveStamp(leaveSaveStatus, leaveTarget);
    }
  }

  return (
    <>
      <div className={styles.close}>
        <IconButtonLink
          href={COLLECTION_HREF}
          label="Close"
          prefetch
          onNavigate={handleCloseNavigate}
        >
          <CloseIcon />
        </IconButtonLink>
      </div>
      <div className={styles.save}>
        <Message kind="status">{isSaving && !isLeaving && "Saving…"}</Message>
        {saveState.status === "error" && !isLeaving && (
          <Message kind="alert">{saveState.message}</Message>
        )}
        <IconButton
          ref={saveButtonRef}
          variant="brand"
          label="Save"
          isPending={isSaving}
          isDisabled={isUploadingPhoto}
          onPress={() => saveStamp("saved")}
        >
          <CheckIcon />
        </IconButton>
      </div>
      <UnsavedChangesPanel
        triggerRef={saveButtonRef}
        open={isLeaving}
        saveLabel={leaveSaveLabel}
        saveState={saveState}
        isSaveDisabled={isUploadingPhoto}
        onKeepEditing={() => setLeaveTarget(null)}
        onDiscard={handleDiscard}
        onSave={handleSaveAndLeave}
      />
    </>
  );
}
