import { useEffect, useRef, type ChangeEvent, type Dispatch, type Ref, type SetStateAction } from "react";
import { Button } from "@/ui/button";
import { IconButton } from "@/ui/icon-button";
import { AlertIcon, ImageIcon } from "@/ui/icons";
import { Message } from "@/ui/message";
import { Spinner } from "@/ui/spinner";
import type { Draft, DraftPhoto, WriteStatus } from "./scenarios";

const UPLOAD_MS = 900;

async function readPhoto(file: File): Promise<DraftPhoto> {
  const url = URL.createObjectURL(file);
  const image = new Image();

  image.src = url;
  await image.decode();

  return { id: crypto.randomUUID(), url, ratio: image.naturalWidth / image.naturalHeight, status: "uploading" };
}

export function hasContent(draft: Draft) {
  return draft.text.trim() !== "" || draft.photos.length > 0;
}

type DiaryComposerProps = {
  ref?: Ref<HTMLDivElement>;
  mode: "new" | "edit";
  label: string;
  placeholder: string;
  draft: Draft;
  status: WriteStatus;
  isLocked: boolean;
  autoFocus?: boolean;
  setDraft: Dispatch<SetStateAction<Draft>>;
  onSubmit: () => void;
  onCancel?: () => void;
};

export function DiaryComposer({
  ref,
  mode,
  label,
  placeholder,
  draft,
  status,
  isLocked,
  autoFocus,
  setDraft,
  onSubmit,
  onCancel,
}: DiaryComposerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isPending = status === "pending";
  const isUploading = draft.photos.some((photo) => photo.status === "uploading");
  const hasFailedPhoto = draft.photos.some((photo) => photo.status === "failed");
  const canSubmit = hasContent(draft) && !isUploading && !hasFailedPhoto && !isLocked;

  useEffect(() => {
    const textarea = textareaRef.current;

    if (autoFocus && textarea) {
      textarea.focus();
      textarea.setSelectionRange(textarea.value.length, textarea.value.length);
    }
  }, [autoFocus]);

  function finishUploads(ids: DraftPhoto["id"][]) {
    setTimeout(() => {
      setDraft((current) => ({
        ...current,
        photos: current.photos.map((photo) => (ids.includes(photo.id) ? { ...photo, status: "ready" } : photo)),
      }));
    }, UPLOAD_MS);
  }

  async function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = [...(event.target.files ?? [])];

    event.target.value = "";

    const added = await Promise.all(files.map(readPhoto));

    setDraft((current) => ({ ...current, photos: [...current.photos, ...added] }));
    finishUploads(added.map((photo) => photo.id));
  }

  function retryFailed() {
    const failed = draft.photos.filter((photo) => photo.status === "failed").map((photo) => photo.id);

    setDraft((current) => ({
      ...current,
      photos: current.photos.map((photo) => (failed.includes(photo.id) ? { ...photo, status: "uploading" } : photo)),
    }));
    finishUploads(failed);
  }

  function removePhoto(id: DraftPhoto["id"]) {
    setDraft((current) => ({ ...current, photos: current.photos.filter((photo) => photo.id !== id) }));
  }

  return (
    <div ref={ref} className={`diary-composer diary-composer--${mode}`} data-pending={isPending || undefined}>
      <textarea
        className="diary-composer__input"
        dir="auto"
        aria-label={label}
        placeholder={placeholder}
        value={draft.text}
        readOnly={isPending}
        ref={textareaRef}
        onChange={(event) => setDraft((current) => ({ ...current, text: event.target.value }))}
      />
      {draft.photos.length > 0 && (
        <ul className="diary-composer__photos" aria-label="Photos in this entry">
          {draft.photos.map((photo, index) => (
            <li key={photo.id} className="diary-composer__thumb" data-status={photo.status}>
              <img src={photo.url} alt={`Photo ${index + 1}`} />
              {photo.status === "uploading" && (
                <span className="diary-composer__thumb-overlay">
                  <Spinner label={`Uploading photo ${index + 1}`} />
                </span>
              )}
              {photo.status === "failed" && (
                <span className="diary-composer__thumb-overlay diary-composer__thumb-overlay--failed">
                  <AlertIcon />
                </span>
              )}
              <button
                type="button"
                className="diary-composer__remove"
                aria-label={`Remove photo ${index + 1}`}
                disabled={isPending}
                onClick={() => removePhoto(photo.id)}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      {hasFailedPhoto && (
        <div className="diary-composer__problem">
          <Message kind="alert">A photo didn&apos;t upload. Try again or remove it.</Message>
          <Button variant="text" onPress={retryFailed}>
            Try again
          </Button>
        </div>
      )}
      {status === "error" && (
        <Message kind="alert">
          {mode === "new" ? "Couldn't post your entry. Please try again." : "Couldn't save your changes. Please try again."}
        </Message>
      )}
      <div className="diary-composer__actions">
        <IconButton
          label="Add photos"
          variant="ghost"
          isDisabled={isPending}
          onPress={() => fileInputRef.current?.click()}
        >
          <ImageIcon />
        </IconButton>
        <input ref={fileInputRef} type="file" accept="image/*" multiple hidden onChange={handleFiles} />
        {isUploading && <span className="diary-composer__hint">Uploading…</span>}
        <span className="diary-composer__buttons">
          {onCancel && (
            <Button variant="secondary" isDisabled={isPending} onPress={onCancel}>
              Cancel
            </Button>
          )}
          <Button isPending={isPending} isDisabled={!canSubmit} onPress={onSubmit}>
            {mode === "new" ? "Post" : "Save"}
          </Button>
        </span>
      </div>
    </div>
  );
}
