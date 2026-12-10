import type { DraftPhoto } from "./draft";
import { AlertIcon, BinIcon } from "@/ui/icons";
import { Spinner } from "@/ui/spinner";
import "./photo-thumbnails.css";

type PhotoThumbnailsProps = {
  photos: DraftPhoto[];
  isPending: boolean;
  onRemove: (id: DraftPhoto["id"]) => void;
};

export function PhotoThumbnails({ photos, isPending, onRemove }: PhotoThumbnailsProps) {
  if (photos.length === 0) {
    return null;
  }

  return (
    <ul className="thumbs" aria-label="Photos in this entry">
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
            onClick={() => onRemove(photo.id)}
          >
            <BinIcon />
          </button>
        </li>
      ))}
    </ul>
  );
}
