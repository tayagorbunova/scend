import { useEffect, useRef, type CSSProperties } from "react";
import type { DraftPhoto } from "@/features/diary/draft";
import { AlertIcon, BinIcon, CloseIcon } from "@/ui/icons";
import { Spinner } from "@/ui/spinner";
import { useExploration } from "../use-exploration";
import "./photo-thumbnails.css";

type PhotoThumbnailsProps = {
  photos: DraftPhoto[];
  isPending: boolean;
  onRemove: (id: DraftPhoto["id"]) => void;
};

export function PhotoThumbnails({ photos, isPending, onRemove }: PhotoThumbnailsProps) {
  const { values, key } = useExploration("diary-photos");
  const style = {
    "--thumbs-height": `${values.height ?? 6}rem`,
    "--thumbs-chip": `${values.chip ?? 1.625}rem`,
    "--thumbs-veil": `${values.veil ?? 55}%`,
  } as CSSProperties;
  const listRef = useRef<HTMLUListElement>(null);
  const fieldRef = useRef<HTMLTextAreaElement | null>(null);
  const removedIndexRef = useRef<number | null>(null);

  useEffect(() => {
    const index = removedIndexRef.current;

    if (index === null) {
      return;
    }

    removedIndexRef.current = null;

    const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>(".thumbs__remove") ?? [];

    (buttons[Math.min(index, buttons.length - 1)] ?? fieldRef.current)?.focus();
  }, [photos]);

  function handleRemove(index: number, id: DraftPhoto["id"]) {
    removedIndexRef.current = index;
    fieldRef.current = listRef.current?.closest(".diary-composer")?.querySelector("textarea") ?? null;
    onRemove(id);
  }

  if (photos.length === 0) {
    return null;
  }

  return (
    <ul key={key} ref={listRef} className="thumbs" style={style} aria-label="Photos in this entry">
      {photos.map((photo, index) => (
        <li key={photo.key} className="thumbs__item">
          <img className="thumbs__image" src={photo.url} width={photo.width} height={photo.height} alt={`Photo ${index + 1}`} />
          {photo.status === "uploading" && (
            <span className="thumbs__overlay">
              <Spinner label={`Uploading photo ${index + 1}`} />
            </span>
          )}
          {photo.status === "failed" && (
            <span className="thumbs__overlay thumbs__overlay--failed">
              <AlertIcon />
            </span>
          )}
          <button
            type="button"
            className="thumbs__remove"
            aria-label={`Remove photo ${index + 1}`}
            disabled={isPending}
            onClick={() => handleRemove(index, photo.id)}
          >
            {values.icon === "Cross" ? <CloseIcon /> : <BinIcon />}
          </button>
        </li>
      ))}
    </ul>
  );
}
