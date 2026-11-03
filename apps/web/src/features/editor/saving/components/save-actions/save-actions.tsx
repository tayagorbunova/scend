import type { StampStatus } from "@scend/contracts";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useLeaveGuard } from "@/lib/leave-guard/leave-guard";
import { IconButton } from "@/ui/icon-button";
import { CheckIcon } from "@/ui/icons";
import { Message } from "@/ui/message";
import type { EditedStamp } from "../../../types/edited-stamp";
import type { EditorArtwork } from "../../../helpers/editor-artwork";
import { getCloseHref } from "../../../helpers/edited-stamp";
import { DeleteStampButton } from "../delete-stamp-button/delete-stamp-button";
import { getStampWriteErrorMessage } from "../../helpers/stamp-write-messages";
import { UnsavedChangesPanel } from "../unsaved-changes-panel/unsaved-changes-panel";
import type { StampWriteMutation } from "../../hooks/use-stamp-write";
import { useUnsavedChangesWarning } from "@/lib/leave-guard/use-unsaved-changes-warning";
import styles from "./save-actions.module.css";

type SaveActionsProps = {
  editedStamp: EditedStamp;
  artwork: EditorArtwork;
  hasUnsavedChanges: boolean;
  isEditingText: boolean;
  isUploadingPhoto: boolean;
  write: StampWriteMutation;
};

export function SaveActions({
  editedStamp,
  artwork,
  hasUnsavedChanges,
  isEditingText,
  isUploadingPhoto,
  write,
}: SaveActionsProps) {
  const router = useRouter();
  const saveButtonRef = useRef<HTMLButtonElement>(null);
  const [leaveTarget, setLeaveTarget] = useState<string | null>(null);
  const isLocked = write.isPending || write.isSuccess;
  const isSaving = isLocked && write.variables?.kind === "save";
  const isSavedStamp = editedStamp.kind === "existing" && editedStamp.stamp.status === "saved";
  let saveErrorMessage = null;
  let leaveStatus: StampStatus = "draft";
  let leaveSaveLabel = "Save as draft";

  if (write.error && write.variables?.kind === "save") {
    saveErrorMessage = getStampWriteErrorMessage(write.error, write.variables);
  }

  if (isSavedStamp) {
    leaveStatus = "saved";
    leaveSaveLabel = "Save changes";
  }

  useUnsavedChangesWarning(hasUnsavedChanges || isEditingText);

  function requestLeave(href: string) {
    if (isLocked) {
      return true;
    }

    if (!hasUnsavedChanges) {
      return false;
    }

    if (write.isError) {
      write.reset();
    }

    setLeaveTarget(href);
    return true;
  }

  useLeaveGuard(requestLeave);

  function save(status: StampStatus, destination: string) {
    if (isLocked) {
      return;
    }

    write.mutate({
      kind: "save",
      stamp: editedStamp,
      status,
      artwork,
      hasArtworkChanged: hasUnsavedChanges,
      destination,
    });
  }

  function handleSave() {
    const closeHref = getCloseHref(editedStamp);

    if (isSavedStamp && !hasUnsavedChanges) {
      router.push(closeHref);
      return;
    }

    save("saved", closeHref);
  }

  function handleDiscard() {
    if (leaveTarget) {
      router.push(leaveTarget);
    }
  }

  function handleSaveAndLeave() {
    if (leaveTarget) {
      save(leaveStatus, leaveTarget);
    }
  }

  return (
    <div className={styles.actions}>
      {saveErrorMessage && !leaveTarget && <Message kind="alert">{saveErrorMessage}</Message>}
      {editedStamp.kind === "existing" && (
        <DeleteStampButton id={editedStamp.stamp.id} write={write} isLocked={isLocked} />
      )}
      <IconButton
        ref={saveButtonRef}
        variant="brand"
        label="Save"
        isPending={isSaving}
        isDisabled={isUploadingPhoto}
        onPress={handleSave}
      >
        <CheckIcon />
      </IconButton>
      <UnsavedChangesPanel
        triggerRef={saveButtonRef}
        isOpen={leaveTarget !== null}
        saveLabel={leaveSaveLabel}
        isSaving={isSaving}
        isSaveDisabled={isUploadingPhoto}
        errorMessage={saveErrorMessage}
        onKeepEditing={() => setLeaveTarget(null)}
        onDiscard={handleDiscard}
        onSave={handleSaveAndLeave}
      />
    </div>
  );
}
