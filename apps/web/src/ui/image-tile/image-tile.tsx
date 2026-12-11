"use client";

import Image from "next/image";
import { useState } from "react";
import { ToggleButton } from "react-aria-components";
import { ImageIcon } from "../icons";
import { Spinner } from "../spinner";
import styles from "./image-tile.module.css";

type ImageTileProps = {
  src: string;
  label: string;
  isSelected: boolean;
  onChange: (isSelected: boolean) => void;
};

type PendingImageTileProps = {
  label: string;
};

export function ImageTile({ src, label, isSelected, onChange }: ImageTileProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  let picture = (
    <Image
      className={styles.image}
      src={src}
      alt=""
      crossOrigin="anonymous"
      fill
      unoptimized
      onError={() => setFailedSrc(src)}
    />
  );

  if (failedSrc === src) {
    picture = (
      <span className={styles.missing}>
        <ImageIcon />
      </span>
    );
  }

  return (
    <ToggleButton
      className={styles.tile}
      aria-label={label}
      isSelected={isSelected}
      onChange={onChange}
    >
      <span className={styles.frame}>{picture}</span>
    </ToggleButton>
  );
}

export function PendingImageTile({ label }: PendingImageTileProps) {
  return (
    <span className={`${styles.tile} ${styles.pending}`}>
      <Spinner label={label} />
    </span>
  );
}
