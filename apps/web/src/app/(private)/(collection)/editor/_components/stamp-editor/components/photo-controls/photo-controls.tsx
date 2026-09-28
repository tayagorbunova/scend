import { PHOTO_TYPES } from "@scend/contracts";
import { Button } from "@/ui/button";
import { FileButton } from "@/ui/file-button";
import { Message } from "@/ui/message";
import { PHOTO_WARNING_MESSAGES } from "../../constants";
import { usePhotoUpload } from "../../hooks";
import { useStampEditorStore } from "../../store";
import styles from "../controls.module.css";

export default function PhotoControls() {
  const hasPhoto = useStampEditorStore((state) => state.stamp.image !== null);
  const photoWarning = useStampEditorStore((state) => {
    if (!state.stamp.image) {
      return null;
    }

    return state.photoWarnings[state.stamp.image.imageId] ?? null;
  });
  const photoUpload = useStampEditorStore((state) => state.photoUpload);
  const removePhoto = useStampEditorStore((state) => state.removePhoto);

  const uploadPhotoFile = usePhotoUpload();

  const isUploading = photoUpload.status === "uploading";

  let chooseLabel = "Add photo";

  if (hasPhoto) {
    chooseLabel = "Replace photo";
  }

  let statusMessage = "";

  if (isUploading) {
    statusMessage = "Uploading photo…";
  } else if (photoWarning) {
    statusMessage = PHOTO_WARNING_MESSAGES[photoWarning];
  }

  function handleSelect(files: File[]) {
    const [file] = files;

    if (!file) {
      return;
    }

    void uploadPhotoFile(file);
  }

  return (
    <>
      <div className={styles.row}>
        <FileButton
          variant="secondary"
          isPending={isUploading}
          acceptedFileTypes={[...PHOTO_TYPES]}
          onSelect={handleSelect}
        >
          {chooseLabel}
        </FileButton>
        {hasPhoto && (
          <Button variant="secondary" isDisabled={isUploading} onPress={removePhoto}>
            Remove photo
          </Button>
        )}
        <Message kind="status">{statusMessage}</Message>
      </div>
      {photoUpload.status === "error" && <Message kind="alert">{photoUpload.message}</Message>}
    </>
  );
}
