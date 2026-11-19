import type { StampStatus } from "@scend/contracts";
import { useRef, useState } from "react";
import { useLeaveGuard } from "@/lib/leave-guard/leave-guard";
import { useNavigate } from "@/lib/navigation/use-navigate";
import { usePanelHref } from "@/lib/panel/use-panel";
import { IconButton } from "@/ui/icon-button";
import { CheckIcon } from "@/ui/icons";
import { Message } from "@/ui/message";
import type { EditedStamp } from "../../../types/edited-stamp";
import type { EditorArtwork } from "../../../helpers/editor-artwork";
import { getClosePanel } from "../../../helpers/edited-stamp";
import { DeleteStampButton } from "../delete-stamp-button/delete-stamp-button";
import { getStampWriteErrorMessage } from "../../helpers/stamp-write-messages";
import { UnsavedChangesPanel } from "../unsaved-changes-panel/unsaved-changes-panel";
import type { StampDestination, StampWriteMutation } from "../../hooks/use-stamp-write";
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
  const navigate = useNavigate();
  const panelHref = usePanelHref();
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

  useLeaveGuard("panel", requestLeave);

  function save(status: StampStatus, destination: StampDestination) {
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
    if (isSavedStamp && !hasUnsavedChanges) {
      navigate(panelHref(getClosePanel(editedStamp)));
      return;
    }

    save("saved", { kind: "card" });
  }

  function handleDiscard() {
    if (leaveTarget) {
      navigate(leaveTarget);
    }
  }

  function handleSaveAndLeave() {
    if (leaveTarget) {
      save(leaveStatus, { kind: "href", href: leaveTarget });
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
