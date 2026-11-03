"use client";

import { DIARY_PHOTOS_MAX, DIARY_TEXT_MAX_LENGTH, PHOTO_TYPES } from "@scend/contracts";
import Image from "next/image";
import { useEffect, useRef, type Ref } from "react";
import { Button } from "@/ui/button";
import { IconButton } from "@/ui/icon-button";
import { IconFileButton } from "@/ui/icon-file-button";
import { AlertIcon, CloseIcon, ImageIcon } from "@/ui/icons";
import { Message } from "@/ui/message";
import { Spinner } from "@/ui/spinner";
import { hasContent } from "../../helpers/drafts";
import type { Draft, DraftPhoto } from "../../types/draft";
import styles from "./diary-composer.module.css";

const TOO_MANY_PHOTOS_MESSAGE = `An entry can hold up to ${DIARY_PHOTOS_MAX} photos. Remove some to continue.`;

type DiaryComposerProps = {
  ref?: Ref<HTMLDivElement>;
  mode: "new" | "edit";
  label: string;
  placeholder: string;
  draft: Draft;
  isPending: boolean;
  isLocked: boolean;
  errorMessage: string | null;
  autoFocus?: boolean;
  onTextChange: (text: string) => void;
  onAddPhotos: (files: File[]) => void;
  onRemovePhoto: (key: DraftPhoto["key"]) => void;
  onRetryPhotos: () => void;
  onSubmit: () => void;
  onCancel?: () => void;
};

export function DiaryComposer({
  ref,
  mode,
  label,
  placeholder,
  draft,
  isPending,
  isLocked,
  errorMessage,
  autoFocus = false,
  onTextChange,
  onAddPhotos,
  onRemovePhoto,
  onRetryPhotos,
  onSubmit,
  onCancel,
}: DiaryComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isUploading = draft.photos.some((photo) => photo.status === "uploading");
  const failedPhoto = draft.photos.find((photo) => photo.status === "failed");
  const hasTooManyPhotos = draft.photos.length > DIARY_PHOTOS_MAX;
  const canSubmit =
    hasContent(draft) && !isUploading && !failedPhoto && !hasTooManyPhotos && !isLocked;
  const submitLabel = mode === "new" ? "Post" : "Save";

  useEffect(() => {
    const textarea = textareaRef.current;

    if (autoFocus && textarea) {
      textarea.focus();
      textarea.setSelectionRange(textarea.value.length, textarea.value.length);
    }
  }, [autoFocus]);

  return (
    <div ref={ref} className={styles.composer} data-pending={isPending || undefined}>
      <textarea
        ref={textareaRef}
        className={styles.input}
        dir="auto"
        aria-label={label}
        placeholder={placeholder}
        value={draft.text}
        maxLength={DIARY_TEXT_MAX_LENGTH}
        readOnly={isPending}
        onChange={(event) => onTextChange(event.target.value)}
      />
      {draft.photos.length > 0 && (
        <ul className={styles.photos} aria-label="Photos in this entry">
          {draft.photos.map((photo, index) => (
            <li key={photo.key} className={styles.thumbnail} data-status={photo.status}>
              <Image
                className={styles.preview}
                src={photo.previewUrl}
                alt={`Photo ${index + 1}`}
                width={photo.width}
                height={photo.height}
                unoptimized
              />
              {photo.status === "uploading" && (
                <span className={styles.overlay}>
                  <Spinner label={`Uploading photo ${index + 1}`} />
                </span>
              )}
              {photo.status === "failed" && (
                <span className={`${styles.overlay} ${styles.failed}`}>
                  <AlertIcon />
                </span>
              )}
              <span className={styles.remove}>
                <IconButton
                  label={`Remove photo ${index + 1}`}
                  size="sm"
                  isDisabled={isPending}
                  onPress={() => onRemovePhoto(photo.key)}
                >
                  <CloseIcon />
                </IconButton>
              </span>
            </li>
          ))}
        </ul>
      )}
      {failedPhoto && (
        <div className={styles.problem}>
          <Message kind="alert">{failedPhoto.message}</Message>
          <Button variant="text" onPress={onRetryPhotos}>
            Try again
          </Button>
        </div>
      )}
      {hasTooManyPhotos && <Message kind="alert">{TOO_MANY_PHOTOS_MESSAGE}</Message>}
      {errorMessage && <Message kind="alert">{errorMessage}</Message>}
      <div className={styles.actions}>
        <IconFileButton
          label="Add photos"
          variant="ghost"
          acceptedFileTypes={PHOTO_TYPES}
          isDisabled={isPending || isLocked}
          onSelect={onAddPhotos}
        >
          <ImageIcon />
        </IconFileButton>
        {isUploading && <span className={styles.hint}>Uploading…</span>}
        <span className={styles.buttons}>
          {mode === "edit" && (
            <Button variant="secondary" isDisabled={isPending} onPress={onCancel}>
              Cancel
            </Button>
          )}
          <Button isPending={isPending} isDisabled={!canSubmit} onPress={onSubmit}>
            {submitLabel}
          </Button>
        </span>
      </div>
    </div>
  );
}
