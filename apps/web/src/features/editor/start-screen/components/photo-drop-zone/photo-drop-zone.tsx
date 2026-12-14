import { PHOTO_TYPES, STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import { useEffect, useState } from "react";
import { DEFAULT_STAMP_EDGE, getStampOutlinePath } from "@/lib/stamp-outline";
import { Switch } from "@/ui/switch";
import { FileDropZone } from "@/ui/file-drop-zone";
import { ImageIcon } from "@/ui/icons";
import { Message } from "@/ui/message";
import { Spinner } from "@/ui/spinner";
import {
  getPhotoUploadErrorMessage,
  PHOTO_WARNING_MESSAGES,
} from "../../../photos/helpers/photo-messages";
import type { PhotoUpload } from "../../../photos/hooks/use-photo-upload";
import styles from "./photo-drop-zone.module.css";

const PHOTO_MARGIN = 40;

const OUTLINE_PATH = getStampOutlinePath(DEFAULT_STAMP_EDGE);

type PhotoDropZoneProps = {
  upload: PhotoUpload;
};

type Preview = {
  url: string;
  isShowable: boolean;
};

function getLabel(upload: PhotoUpload) {
  if (upload.isIdle) {
    return "Upload your photo";
  }

  if (upload.isError) {
    return "Try another photo";
  }

  return "Replace photo";
}

function getPendingMessage(upload: PhotoUpload) {
  return upload.variables?.removeBackground ? "Making your cutout…" : "Uploading your photo…";
}

function getStatusMessage(upload: PhotoUpload) {
  if (upload.isPending) {
    return getPendingMessage(upload);
  }

  if (!upload.data) {
    return "";
  }

  if (upload.data.warning) {
    return PHOTO_WARNING_MESSAGES[upload.data.warning];
  }

  return upload.variables?.removeBackground ? "Your cutout is ready." : "Your photo is ready.";
}

export function PhotoDropZone({ upload }: PhotoDropZoneProps) {
  const [preview, setPreview] = useState<Preview | null>(null);
  const label = getLabel(upload);
  const previewUrl = preview?.url;
  let pictureUrl = null;

  useEffect(() => {
    if (!previewUrl) {
      return;
    }

    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  if (upload.isPending && preview?.isShowable) {
    pictureUrl = preview.url;
  } else if (upload.data) {
    pictureUrl = upload.data.url;
  }

  function handleSelect(file: File) {
    if (upload.isPending) {
      return;
    }

    setPreview({ url: URL.createObjectURL(file), isShowable: true });
    upload.mutate({ file, removeBackground: upload.removeBackground });
  }

  function handlePictureError() {
    if (upload.isPending && preview) {
      setPreview({ ...preview, isShowable: false });
    }
  }

  return (
    <div className={styles.photo}>
      <FileDropZone
        label={label}
        dropLabel="Drop or paste a photo"
        acceptedFileTypes={PHOTO_TYPES}
        onSelect={handleSelect}
      >
        {({ isDropTarget, isHovered }) => (
          <span
            className={styles.stamp}
            data-drop-target={isDropTarget || undefined}
            data-hovered={isHovered || undefined}
            data-has-picture={pictureUrl !== null || undefined}
          >
            <svg
              className={styles.shape}
              viewBox={`0 0 ${STAMP_WIDTH} ${STAMP_HEIGHT}`}
              aria-hidden="true"
            >
              <path className={styles.paper} d={OUTLINE_PATH} />
              {pictureUrl && (
                <image
                  key={preview?.url}
                  className={styles.picture}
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
              <path className={styles.outline} d={OUTLINE_PATH} />
            </svg>
            {upload.isPending && (
              <span className={styles.overlay}>
                <Spinner label={getPendingMessage(upload)} />
              </span>
            )}
            {!pictureUrl && !upload.isPending && (
              <span className={styles.prompt}>
                <span className={styles.promptIcon}>
                  <ImageIcon />
                </span>
                {label}
              </span>
            )}
          </span>
        )}
      </FileDropZone>
      <Switch
        isSelected={upload.removeBackground}
        isDisabled={upload.isPending}
        onChange={upload.setRemoveBackground}
      >
        Remove background
      </Switch>
      <Message kind="status">{getStatusMessage(upload)}</Message>
      {upload.error && <Message kind="alert">{getPhotoUploadErrorMessage(upload.error)}</Message>}
    </div>
  );
}
