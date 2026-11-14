import { useState, type CSSProperties, type ReactNode } from "react";
import type { DiaryPhoto } from "@scend/contracts";

const ROW_SIZE = 3;

function ratio(photo: DiaryPhoto) {
  return photo.width / photo.height;
}

function getRowSizes(count: number) {
  if (count <= ROW_SIZE) {
    return [count];
  }

  const fullRows = Math.floor(count / ROW_SIZE);
  const remainder = count % ROW_SIZE;

  if (remainder === 0) {
    return Array<number>(fullRows).fill(ROW_SIZE);
  }

  /* A leftover single photo would sit alone and huge, so it pairs up with a row of 3 as 2 + 2. */
  if (remainder === 1) {
    return [2, 2, ...Array<number>(fullRows - 1).fill(ROW_SIZE)];
  }

  return [2, ...Array<number>(fullRows).fill(ROW_SIZE)];
}

const MIN_SHARE_OF_ROW = 0.15;

// Draft photos carry a key that outlives their upload; saved photos are keyed by id.
type GridPhoto = DiaryPhoto & { key?: string };

function getKey(photo: GridPhoto) {
  return photo.key ?? photo.id;
}

function splitIntoRows<Photo extends GridPhoto>(photos: Photo[]) {
  const sizes = getRowSizes(photos.length);
  let start = 0;

  return sizes.flatMap((size) => {
    const row = photos.slice(start, start + size);
    const ratioSum = row.reduce((sum, photo) => sum + ratio(photo), 0);

    start += size;

    /* A photo squeezed below this share of the row becomes a sliver, so the row stacks instead. */
    return row.some((photo) => ratio(photo) / ratioSum < MIN_SHARE_OF_ROW) ? row.map((photo) => [photo]) : [row];
  });
}

type PhotoGridProps<Photo extends GridPhoto> = {
  photos: Photo[];
  renderOverlay?: (photo: Photo, index: number) => ReactNode;
};

/* Each row shares one height, so every photo keeps its own proportions without cropping. */
export function PhotoGrid<Photo extends GridPhoto>({ photos, renderOverlay }: PhotoGridProps<Photo>) {
  if (photos.length === 0) {
    return null;
  }

  return (
    <div className="diary-photos">
      {splitIntoRows(photos).map((row) => {
        const ratioSum = row.reduce((sum, photo) => sum + ratio(photo), 0);
        const rowStyle = { "--diary-row-ratio": ratioSum, "--diary-row-count": row.length } as CSSProperties;

        return (
          <div key={getKey(row[0]!)} className="diary-photo-row" style={rowStyle}>
            {row.map((photo) => (
              <span key={getKey(photo)} className="diary-photo-frame" style={{ flex: `${ratio(photo) * 100} 1 0` }}>
                <DiaryPhotoImage photo={photo} label={`Photo ${photos.indexOf(photo) + 1} of ${photos.length}`} />
                {renderOverlay?.(photo, photos.indexOf(photo))}
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );
}

type DiaryPhotoImageProps = {
  photo: DiaryPhoto;
  label: string;
};

function DiaryPhotoImage({ photo, label }: DiaryPhotoImageProps) {
  const [hasFailed, setHasFailed] = useState(false);

  if (hasFailed) {
    return (
      <span className="diary-photo diary-photo--failed" style={{ aspectRatio: ratio(photo) }}>
        Photo didn&apos;t load
      </span>
    );
  }

  return (
    <img
      className="diary-photo"
      src={photo.url}
      alt={label}
      style={{ aspectRatio: ratio(photo) }}
      onError={() => setHasFailed(true)}
    />
  );
}
