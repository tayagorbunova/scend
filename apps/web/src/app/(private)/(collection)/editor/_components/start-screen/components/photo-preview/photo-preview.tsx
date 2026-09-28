import { useState } from "react";
import Image from "next/image";
import { PHOTO_TYPES } from "@scend/contracts";
import { Button } from "@/ui/button";
import { FileButton } from "@/ui/file-button";
import { Message } from "@/ui/message";
import { PHOTO_WARNING_MESSAGES } from "../../../stamp-editor/constants";
import type { PhotoState } from "../../hooks";
import styles from "./photo-preview.module.css";

type PhotoPreviewProps = {
  photoState: PhotoState;
  isWaitingForCutout: boolean;
  onPhotoSelect: (photo: File) => void;
  onContinueWithoutPhoto: () => void;
};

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

export default function PhotoPreview({
  photoState,
  isWaitingForCutout,
  onPhotoSelect,
  onContinueWithoutPhoto,
}: PhotoPreviewProps) {
  const [unshowablePreviewUrl, setUnshowablePreviewUrl] = useState<string | null>(null);

  function handlePhotoSelect(files: File[]) {
    const [photo] = files;

    if (!photo) {
      return;
    }

    onPhotoSelect(photo);
  }

  const tryAnotherPhoto = (
    <FileButton
      variant="secondary"
      acceptedFileTypes={[...PHOTO_TYPES]}
      onSelect={handlePhotoSelect}
    >
      Try another photo
    </FileButton>
  );

  let picture = null;
  let actions = null;

  if (photoState.status === "making" && photoState.previewUrl === unshowablePreviewUrl) {
    picture = (
      <div role="img" aria-label="Your photo" className={styles.frame}>
        <span className={styles.placeholder}>No preview</span>
      </div>
    );
  } else if (photoState.status === "making") {
    picture = (
      <div className={styles.frame}>
        <Image
          className={styles.image}
          src={photoState.previewUrl}
          alt="Your photo"
          fill
          unoptimized
          onError={() => setUnshowablePreviewUrl(photoState.previewUrl)}
        />
      </div>
    );
  } else if (photoState.status === "ready") {
    picture = (
      <div className={styles.frame}>
        <Image
          className={styles.image}
          src={photoState.cutout.url}
          alt="Your cutout"
          crossOrigin="anonymous"
          fill
          unoptimized
        />
      </div>
    );
    actions = tryAnotherPhoto;
  } else if (photoState.status === "failed") {
    picture = <Message kind="alert">{photoState.message}</Message>;
    actions = (
      <div className={styles.actions}>
        {tryAnotherPhoto}
        <Button variant="secondary" onPress={onContinueWithoutPhoto}>
          Continue without a photo
        </Button>
      </div>
    );
  }

  return (
    <div className={styles.photo}>
      {picture}
      <Message kind="status">{getStatusMessage(photoState, isWaitingForCutout)}</Message>
      {actions}
    </div>
  );
}
