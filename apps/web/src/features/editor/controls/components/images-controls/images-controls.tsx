import { MAX_PHOTOS } from "@scend/contracts";
import { IconButton } from "@/ui/icon-button";
import { BinIcon } from "@/ui/icons";
import { ImageTile, PendingImageTile } from "@/ui/image-tile";
import { Message } from "@/ui/message";
import { Switch } from "@/ui/switch";
import {
  getPhotoUploadErrorMessage,
  PHOTO_WARNING_MESSAGES,
} from "../../../photos/helpers/photo-messages";
import type { PhotoUpload } from "../../../photos/hooks/use-photo-upload";
import { useEditorActions, useEditorStore } from "../../../state/editor-provider";
import { selectSelectedPhoto } from "../../../state/editor-selectors";
import styles from "./images-controls.module.css";

type ImagesControlsProps = {
  upload: Pick<PhotoUpload, "isPending" | "error" | "removeBackground" | "setRemoveBackground">;
};

export function ImagesControls({ upload }: ImagesControlsProps) {
  const photos = useEditorStore((state) => state.photos);
  const selected = useEditorStore(selectSelectedPhoto);
  const { select, removePhoto } = useEditorActions();
  const pendingLabel = upload.removeBackground ? "Making your cutout…" : "Uploading…";
  const warningMessage = selected?.warning ? PHOTO_WARNING_MESSAGES[selected.warning] : "";

  return (
    <div className={styles.controls}>
      {(photos.length > 0 || upload.isPending) && (
        <ul className={styles.tiles} aria-label="Images on the stamp">
          {photos.map((photo, index) => (
            <li key={photo.id} className={styles.slot}>
              <ImageTile
                src={photo.url}
                label={`Image ${index + 1}`}
                isSelected={photo.id === selected?.id}
                onChange={() => select({ kind: "photo", id: photo.id })}
              />
              <span className={styles.remove}>
                <IconButton
                  label={`Remove image ${index + 1}`}
                  variant="overlay"
                  size="xs"
                  isDisabled={upload.isPending}
                  onPress={() => removePhoto(photo.id)}
                >
                  <BinIcon />
                </IconButton>
              </span>
            </li>
          ))}
          {upload.isPending && (
            <li>
              <PendingImageTile label={pendingLabel} />
            </li>
          )}
        </ul>
      )}
      <Message kind="status">{warningMessage}</Message>
      {photos.length === 0 && !upload.isPending && (
        <Message kind="note">No images on this stamp yet.</Message>
      )}
      {photos.length >= MAX_PHOTOS && (
        <Message kind="note">A stamp holds up to {MAX_PHOTOS} images.</Message>
      )}
      <div className={styles.switch}>
        <Switch
          isSelected={upload.removeBackground}
          isDisabled={upload.isPending}
          onChange={upload.setRemoveBackground}
        >
          Remove background
        </Switch>
      </div>
      {upload.error && <Message kind="alert">{getPhotoUploadErrorMessage(upload.error)}</Message>}
    </div>
  );
}
