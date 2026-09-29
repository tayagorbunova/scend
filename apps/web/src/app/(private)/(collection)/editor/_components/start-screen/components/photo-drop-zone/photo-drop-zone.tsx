import { useState } from "react";
import { PHOTO_TYPES, STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import { STAMP_OUTLINE_PATH } from "@/lib/stamp-outline-path";
import { FileDropZone } from "@/ui/file-drop-zone";
import { ImageIcon } from "@/ui/icons";
import { Message } from "@/ui/message";
import { Spinner } from "@/ui/spinner";
import { PHOTO_WARNING_MESSAGES } from "../../../stamp-editor/constants";
import type { PhotoState } from "../../hooks";
import styles from "./photo-drop-zone.module.css";

const PHOTO_MARGIN = 40;

type PhotoDropZoneProps = {
  photoState: PhotoState;
  isWaitingForCutout: boolean;
  onPhotoSelect: (photo: File) => void;
};

function getLabel(photoState: PhotoState) {
  if (photoState.status === "none") {
    return "Upload photo";
  }

  if (photoState.status === "failed") {
    return "Try another photo";
  }

  return "Replace photo";
}

function getStatusMessage(photoState: PhotoState, isWaitingForCutout: boolean) {
  if (photoState.status === "making" && isWaitingForCutout) {
    return "Making your cutout… The editor opens when it's ready.";
  }

  if (photoState.status === "making") {
    return "Making your cutout…";
  }

  if (photoState.status !== "ready") {
    return "";
  }

  if (photoState.cutout.warning) {
    return PHOTO_WARNING_MESSAGES[photoState.cutout.warning];
  }

  return "Your cutout is ready.";
}

export default function PhotoDropZone({
  photoState,
  isWaitingForCutout,
  onPhotoSelect,
}: PhotoDropZoneProps) {
  const [unshowablePreviewUrl, setUnshowablePreviewUrl] = useState<string | null>(null);

  const label = getLabel(photoState);

  let pictureUrl: string | null = null;

  if (photoState.status === "making" && photoState.previewUrl !== unshowablePreviewUrl) {
    pictureUrl = photoState.previewUrl;
  } else if (photoState.status === "ready") {
    pictureUrl = photoState.cutout.url;
  }

  function handleSelect(files: File[]) {
    const [photo] = files;

    if (!photo) {
      return;
    }

    onPhotoSelect(photo);
  }

  function handlePictureError() {
    if (photoState.status === "making") {
      setUnshowablePreviewUrl(photoState.previewUrl);
    }
  }

  return (
    <div className={styles.photo}>
      <FileDropZone
        label={label}
        dropLabel="Drop or paste a photo"
        acceptedFileTypes={[...PHOTO_TYPES]}
        onSelect={handleSelect}
      >
        {({ isDropTarget, isHovered, isFocusVisible }) => (
          <span
            className={styles.stamp}
            data-drop-target={isDropTarget || undefined}
            data-hovered={isHovered || undefined}
            data-focus-visible={isFocusVisible || undefined}
          >
            <svg
              className={styles.shape}
              viewBox={`0 0 ${STAMP_WIDTH} ${STAMP_HEIGHT}`}
              aria-hidden="true"
            >
              <path className={styles.paper} d={STAMP_OUTLINE_PATH} />
              {pictureUrl && (
                <image
                  href={pictureUrl}
                  x={PHOTO_MARGIN}
                  y={PHOTO_MARGIN}
                  width={STAMP_WIDTH - 2 * PHOTO_MARGIN}
                  height={STAMP_HEIGHT - 2 * PHOTO_MARGIN}
                  preserveAspectRatio="xMidYMid meet"
                  crossOrigin="anonymous"
                  onError={handlePictureError}
                />
              )}
              <path className={styles.outline} d={STAMP_OUTLINE_PATH} />
            </svg>
            {photoState.status === "making" && (
              <span className={styles.overlay}>
                <Spinner />
              </span>
            )}
            {!pictureUrl && photoState.status !== "making" && (
              <span className={styles.prompt}>
                <ImageIcon />
                {label}
              </span>
            )}
          </span>
        )}
      </FileDropZone>
      <Message kind="status">{getStatusMessage(photoState, isWaitingForCutout)}</Message>
      {photoState.status === "failed" && <Message kind="alert">{photoState.message}</Message>}
    </div>
  );
}
