import { useState, type CSSProperties, type ReactNode } from "react";
import type { DiaryPhoto } from "./mock-entries";

const ROW_SIZE = 3;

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

function splitIntoRows<Photo extends DiaryPhoto>(photos: Photo[]) {
  const sizes = getRowSizes(photos.length);
  let start = 0;

  return sizes.flatMap((size) => {
    const row = photos.slice(start, start + size);
    const ratioSum = row.reduce((sum, photo) => sum + photo.ratio, 0);

    start += size;

    /* A photo squeezed below this share of the row becomes a sliver, so the row stacks instead. */
    return row.some((photo) => photo.ratio / ratioSum < MIN_SHARE_OF_ROW) ? row.map((photo) => [photo]) : [row];
  });
}

type PhotoGridProps<Photo extends DiaryPhoto> = {
  photos: Photo[];
  renderOverlay?: (photo: Photo, index: number) => ReactNode;
};

/* Each row shares one height, so every photo keeps its own proportions without cropping. */
export function PhotoGrid<Photo extends DiaryPhoto>({ photos, renderOverlay }: PhotoGridProps<Photo>) {
  if (photos.length === 0) {
    return null;
  }

  return (
    <div className="diary-photos">
      {splitIntoRows(photos).map((row) => {
        const ratioSum = row.reduce((sum, photo) => sum + photo.ratio, 0);
        const rowStyle = { "--diary-row-ratio": ratioSum, "--diary-row-count": row.length } as CSSProperties;

        return (
          <div key={row[0]!.id} className="diary-photo-row" style={rowStyle}>
            {row.map((photo) => (
              <span key={photo.id} className="diary-photo-frame" style={{ flex: `${photo.ratio * 100} 1 0` }}>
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
      <span className="diary-photo diary-photo--failed" style={{ aspectRatio: photo.ratio }}>
        Photo didn&apos;t load
      </span>
    );
  }

  return (
    <img
      className="diary-photo"
      src={photo.url}
      alt={label}
      style={{ aspectRatio: photo.ratio }}
      onError={() => setHasFailed(true)}
    />
  );
}
