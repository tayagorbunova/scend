import { PHOTO_TYPES } from "@scend/contracts";
import { Button } from "@/ui/button";
import { Checkbox } from "@/ui/checkbox";
import { FileButton } from "@/ui/file-button";
import { Message } from "@/ui/message";
import {
  getPhotoUploadErrorMessage,
  PHOTO_WARNING_MESSAGES,
} from "../../../photos/helpers/photo-messages";
import type { PhotoUpload } from "../../../photos/hooks/use-photo-upload";
import { useEditorActions, useEditorStore } from "../../../state/editor-provider";
import styles from "./photo-controls.module.css";

type PhotoControlsProps = {
  upload: PhotoUpload;
};

export function PhotoControls({ upload }: PhotoControlsProps) {
  const photo = useEditorStore((state) => state.photo);
  const { removePhoto } = useEditorActions();
  const chooseLabel = photo ? "Replace photo" : "Add photo";
  const warningMessage = photo?.warning ? PHOTO_WARNING_MESSAGES[photo.warning] : "";

  return (
    <div className={styles.controls}>
      <div className={styles.row}>
        <FileButton
          variant="secondary"
          isPending={upload.isPending}
          acceptedFileTypes={PHOTO_TYPES}
          onSelect={(file) => upload.mutate({ file, removeBackground: upload.removeBackground })}
        >
          {chooseLabel}
        </FileButton>
        {photo && (
          <Button variant="secondary" isDisabled={upload.isPending} onPress={removePhoto}>
            Remove photo
          </Button>
        )}
      </div>
      <Checkbox
        isSelected={upload.removeBackground}
        isDisabled={upload.isPending}
        onChange={upload.setRemoveBackground}
      >
        Remove background
      </Checkbox>
      <Message kind="status">{warningMessage}</Message>
      {upload.error && <Message kind="alert">{getPhotoUploadErrorMessage(upload.error)}</Message>}
    </div>
  );
}
