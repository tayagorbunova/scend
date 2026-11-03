"use client";

import type { DiaryPhoto } from "@scend/contracts";
import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { arrangePhotoRows } from "./arrange-photo-rows";
import styles from "./photo-grid.module.css";

// Flex hands out only part of the free space when the grow values add up to less than 1: https://www.w3.org/TR/css-flexbox-1/#flex-grow-property
const FLEX_GROW_SCALE = 100;

type GridPhoto = {
  photo: DiaryPhoto;
  label: string;
  ratio: number;
};

type GridImageProps = {
  item: GridPhoto;
};

function GridImage({ item }: GridImageProps) {
  const [hasFailed, setHasFailed] = useState(false);

  if (hasFailed) {
    return (
      <span className={styles.failed} style={{ aspectRatio: item.ratio }}>
        Photo didn&apos;t load
      </span>
    );
  }

  return (
    <Image
      className={styles.photo}
      src={item.photo.url}
      alt={item.label}
      width={item.photo.width}
      height={item.photo.height}
      unoptimized
      onError={() => setHasFailed(true)}
    />
  );
}

type PhotoGridProps = {
  photos: DiaryPhoto[];
};

export function PhotoGrid({ photos }: PhotoGridProps) {
  if (photos.length === 0) {
    return null;
  }

  const rows = arrangePhotoRows(
    photos.map((photo, index): GridPhoto => ({
      photo,
      label: `Photo ${index + 1} of ${photos.length}`,
      ratio: photo.width / photo.height,
    })),
  );

  return (
    <div className={styles.grid}>
      {rows.map((row) => {
        const rowStyle = {
          "--photo-grid-row-ratio": row.reduce((sum, item) => sum + item.ratio, 0),
          "--photo-grid-row-count": row.length,
        } as CSSProperties;

        return (
          <div key={row[0]?.photo.id} className={styles.row} style={rowStyle}>
            {row.map((item) => (
              <span
                key={item.photo.id}
                className={styles.cell}
                style={{ flexGrow: item.ratio * FLEX_GROW_SCALE }}
              >
                <GridImage item={item} />
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );
}
