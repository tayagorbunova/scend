"use client";

import { DIARY_PHOTOS_MAX, DIARY_TEXT_MAX_LENGTH, PHOTO_TYPES } from "@scend/contracts";
import Image from "next/image";
import { useEffect, useRef, useState, type FocusEvent, type Ref } from "react";
import { Button } from "@/ui/button";
import { IconButton } from "@/ui/icon-button";
import { IconFileButton } from "@/ui/icon-file-button";
import { AlertIcon, BinIcon, ImageIcon } from "@/ui/icons";
import { Message } from "@/ui/message";
import { Spinner } from "@/ui/spinner";
import { hasContent } from "../../helpers/drafts";
import type { Draft, DraftPhoto } from "../../types/draft";
import { PhotoGrid } from "../photo-grid/photo-grid";
import styles from "./diary-composer.module.css";

const TOO_MANY_PHOTOS_MESSAGE = `An entry can hold up to ${DIARY_PHOTOS_MAX} photos. Remove some to continue.`;
const PHOTOS_LABEL = "Photos in this entry";

function focusAtEnd(textarea: HTMLTextAreaElement) {
  textarea.focus();
  textarea.setSelectionRange(textarea.value.length, textarea.value.length);
}

type DiaryComposerProps = {
  ref?: Ref<HTMLDivElement>;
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
} & ({ mode: "new" } | { mode: "edit"; isOpen: boolean; onCancel: () => void });

export function DiaryComposer(props: DiaryComposerProps) {
  const {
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
  } = props;
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isFocused, setIsFocused] = useState(false);
  const isUploading = draft.photos.some((photo) => photo.status === "uploading");
  const failedPhoto = draft.photos.find((photo) => photo.status === "failed");
  const hasTooManyPhotos = draft.photos.length > DIARY_PHOTOS_MAX;
  const canSubmit =
    hasContent(draft) && !isUploading && !failedPhoto && !hasTooManyPhotos && !isLocked;
  const submitLabel = mode === "new" ? "Post" : "Save";
  const hasMessages = Boolean(failedPhoto) || hasTooManyPhotos || errorMessage !== null;
  const isOpen = props.mode === "edit" ? props.isOpen : isFocused || hasContent(draft);

  useEffect(() => {
    const textarea = textareaRef.current;

    if (autoFocus && textarea) {
      focusAtEnd(textarea);
    }
  }, [autoFocus]);

  function handleAddPhotos(files: File[]) {
    onAddPhotos(files);

    if (textareaRef.current) {
      focusAtEnd(textareaRef.current);
    }
  }

  function handleRemovePhoto(key: DraftPhoto["key"]) {
    onRemovePhoto(key);

    if (textareaRef.current) {
      focusAtEnd(textareaRef.current);
    }
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (event.currentTarget.contains(event.relatedTarget) || !document.hasFocus()) {
      return;
    }

    setIsFocused(false);
  }

  function renderPhotoControls(
    photo: DraftPhoto,
    index: number,
    { place }: { place: "grid" | "thumbnail" },
  ) {
    const removeClassName = place === "grid" ? styles.gridRemove : styles.remove;

    return (
      <>
        {photo.status === "uploading" && (
          <span className={`${styles.overlay} ${styles.uploading}`}>
            <Spinner label={`Uploading photo ${index + 1}`} />
          </span>
        )}
        {photo.status === "failed" && (
          <span className={`${styles.overlay} ${styles.failed}`}>
            <AlertIcon />
          </span>
        )}
        <span className={removeClassName}>
          <IconButton
            label={`Remove photo ${index + 1}`}
            size="sm"
            isDisabled={isPending}
            onPress={() => handleRemovePhoto(photo.key)}
          >
            <BinIcon />
          </IconButton>
        </span>
      </>
    );
  }

  function renderPhotos() {
    if (draft.photos.length === 0) {
      return null;
    }

    if (mode === "edit") {
      const gridPhotos = draft.photos.map((photo) => ({
        id: photo.key,
        url: photo.previewUrl,
        width: photo.width,
        height: photo.height,
      }));

      return (
        <div className={styles.grid} role="group" aria-label={PHOTOS_LABEL}>
          <PhotoGrid
            photos={gridPhotos}
            appearance="instant"
            renderOverlay={(index) =>
              draft.photos[index] &&
              renderPhotoControls(draft.photos[index], index, { place: "grid" })
            }
          />
        </div>
      );
    }

    return (
      <ul className={styles.photos} aria-label={PHOTOS_LABEL}>
        {draft.photos.map((photo, index) => (
          <li key={photo.key} className={styles.thumbnail}>
            <Image
              className={styles.preview}
              src={photo.previewUrl}
              alt={`Photo ${index + 1}`}
              width={photo.width}
              height={photo.height}
              unoptimized
            />
            {renderPhotoControls(photo, index, { place: "thumbnail" })}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div
      ref={ref}
      className={`${styles.composer} ${styles[mode]}`}
      data-open={isOpen || undefined}
      data-pending={isPending || undefined}
      onFocus={() => setIsFocused(true)}
      onBlur={handleBlur}
    >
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
      {renderPhotos()}
      {hasMessages && (
        <div className={styles.messages}>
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
        </div>
      )}
      <div className={styles.toolbar}>
        <div className={styles.actions}>
          <IconFileButton
            label="Add photos"
            variant="ghost"
            acceptedFileTypes={PHOTO_TYPES}
            isDisabled={isPending || isLocked}
            onSelect={handleAddPhotos}
          >
            <ImageIcon />
          </IconFileButton>
          {isUploading && <span className={styles.hint}>Uploading…</span>}
          <span className={styles.buttons}>
            {props.mode === "edit" && (
              <Button variant="text" size="sm" isDisabled={isPending} onPress={props.onCancel}>
                Cancel
              </Button>
            )}
            <Button size="sm" isPending={isPending} isDisabled={!canSubmit} onPress={onSubmit}>
              {submitLabel}
            </Button>
          </span>
        </div>
      </div>
    </div>
  );
}
