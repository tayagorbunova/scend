import { Button } from "@/ui/button";
import { FileButton } from "@/ui/file-button";
import { Message } from "@/ui/message";
import { usePhotoUpload } from "../../hooks";
import { useStampEditorStore } from "../../store";
import styles from "../controls.module.css";

const PHOTO_FILE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function PhotoControls() {
  const hasPhoto = useStampEditorStore((state) => state.stamp.image !== null);
  const photoUpload = useStampEditorStore((state) => state.photoUpload);
  const removePhoto = useStampEditorStore((state) => state.removePhoto);

  const uploadPhotoFile = usePhotoUpload();

  const isUploading = photoUpload.status === "uploading";

  let chooseLabel = "Add photo";

  if (hasPhoto) {
    chooseLabel = "Replace photo";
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
          acceptedFileTypes={PHOTO_FILE_TYPES}
          onSelect={handleSelect}
        >
          {chooseLabel}
        </FileButton>
        {hasPhoto && (
          <Button variant="secondary" isDisabled={isUploading} onPress={removePhoto}>
            Remove photo
          </Button>
        )}
        <Message kind="status">{isUploading && "Uploading photo…"}</Message>
      </div>
      {photoUpload.status === "error" && <Message kind="alert">{photoUpload.message}</Message>}
    </>
  );
}
