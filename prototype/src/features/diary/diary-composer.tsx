import { useEffect, useRef, useState, type FocusEvent, type ChangeEvent, type Dispatch, type Ref, type SetStateAction } from "react";
import type { DiaryPhoto } from "@scend/contracts";
import { requestFromBrowser } from "@/lib/api/request-from-browser";
import { Button } from "@/ui/button";
import { IconButton } from "@/ui/icon-button";
import { AlertIcon, ImageIcon } from "@/ui/icons";
import { Message } from "@/ui/message";
import { Spinner } from "@/ui/spinner";
import { PhotoGrid } from "./photo-grid";
import { hasContent, type Draft, type DraftPhoto, type LocalPhoto, type WriteStatus } from "./draft";

async function readPhoto(file: File): Promise<LocalPhoto> {
  const url = URL.createObjectURL(file);
  const image = new Image();

  image.src = url;
  await image.decode();

  const id = crypto.randomUUID();

  return { id, key: id, url, width: image.naturalWidth, height: image.naturalHeight, status: "uploading", file };
}

function uploadPhoto(file: File) {
  const form = new FormData();

  form.append("file", file, file.name);

  return requestFromBrowser<DiaryPhoto>("/images/diary-photos", { method: "POST", body: form });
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
  isClosing?: boolean;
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
  isClosing = false,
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
  const [isFocused, setIsFocused] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const isOpen = mode === "edit" ? hasEntered && !isClosing : isFocused || hasContent(draft) || status !== "idle";

  /* An edit mounts closed and opens on the next frame, so its toolbar slides open like the new-entry box. */
  useEffect(() => {
    const frame = requestAnimationFrame(() => setHasEntered(true));

    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const textarea = textareaRef.current;

    if (autoFocus && textarea) {
      textarea.focus();
      textarea.setSelectionRange(textarea.value.length, textarea.value.length);
    }
  }, [autoFocus]);

  function replacePhoto(localId: DraftPhoto["id"], replace: (photo: LocalPhoto) => DraftPhoto) {
    setDraft((current) => ({
      ...current,
      photos: current.photos.map((photo) => (photo.id === localId && photo.status !== "ready" ? replace(photo) : photo)),
    }));
  }

  async function upload(photo: LocalPhoto) {
    try {
      const uploaded = await uploadPhoto(photo.file);

      replacePhoto(photo.id, () => ({ ...uploaded, key: photo.key, status: "ready" }));
      URL.revokeObjectURL(photo.url);
    } catch {
      replacePhoto(photo.id, (current) => ({ ...current, status: "failed" }));
    }
  }

  async function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = [...(event.target.files ?? [])];

    event.target.value = "";

    const added = await Promise.all(files.map(readPhoto));

    setDraft((current) => ({ ...current, photos: [...current.photos, ...added] }));
    added.forEach((photo) => void upload(photo));
  }

  function retryFailed() {
    for (const photo of draft.photos) {
      if (photo.status === "failed") {
        replacePhoto(photo.id, (current) => ({ ...current, status: "uploading" }));
        void upload(photo);
      }
    }
  }

  function removePhoto(id: DraftPhoto["id"]) {
    setDraft((current) => ({ ...current, photos: current.photos.filter((photo) => photo.id !== id) }));
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget) && document.hasFocus()) {
      setIsFocused(false);
    }
  }

  const textarea = (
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
  );

  function renderPhotoOverlay(photo: DraftPhoto, index: number) {
    return (
      <>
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
          <span aria-hidden="true">×</span>
        </button>
      </>
    );
  }

  /* While editing, photos keep the entry's own grid, so they don't jump between sizes. */
  const photoGrid = draft.photos.length > 0 && (
    <div className="diary-composer__grid" role="group" aria-label="Photos in this entry">
      <PhotoGrid photos={draft.photos} renderOverlay={renderPhotoOverlay} />
    </div>
  );

  const photos = mode === "edit" ? photoGrid : draft.photos.length > 0 && (
    <ul className="diary-composer__photos" aria-label="Photos in this entry">
      {draft.photos.map((photo, index) => (
        <li key={photo.key} className="diary-composer__thumb" data-status={photo.status}>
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
            <span aria-hidden="true">×</span>
          </button>
        </li>
      ))}
    </ul>
  );

  const problems = (
    <>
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
    </>
  );

  const photoButton = (
    <>
      <IconButton label="Add photos" variant="ghost" isDisabled={isPending} onPress={() => fileInputRef.current?.click()}>
        <ImageIcon />
      </IconButton>
      <input ref={fileInputRef} type="file" accept="image/*" multiple hidden onChange={handleFiles} />
    </>
  );

  const submitButton = (
    <span className="diary-composer__buttons">
      {onCancel && (
        <Button variant="text" isDisabled={isPending} onPress={onCancel}>
          Cancel
        </Button>
      )}
      <Button
        isPending={isPending}
        isDisabled={!canSubmit}
        onPress={onSubmit}
      >
        {mode === "new" ? "Post" : "Save"}
      </Button>
    </span>
  );

  const hint = isUploading && <span className="diary-composer__hint">Uploading…</span>;

  return (
    <div
      ref={ref}
      className={`diary-composer diary-composer--${mode}`}
      data-open={isOpen || undefined}
      data-pending={isPending || undefined}
      onFocus={() => setIsFocused(true)}
      onBlur={handleBlur}
    >
      {textarea}
      {photos}
      {problems}
      <div className="diary-composer__toolbar" inert={!isOpen}>
        <div className="diary-composer__actions">
          {photoButton}
          {hint}
          {submitButton}
        </div>
      </div>
    </div>
  );
}
