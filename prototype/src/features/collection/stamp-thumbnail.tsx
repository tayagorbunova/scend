"use client";

import {
  STAMP_HEIGHT,
  STAMP_THUMBNAIL_HEIGHT,
  STAMP_THUMBNAIL_WIDTH,
  STAMP_WIDTH,
  type Stamp,
  type StampDesign,
} from "@scend/contracts";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { getStampLabel } from "./get-stamp-label";
import { STAMP_OUTLINE_PATH } from "@/lib/stamp-outline-path";
import styles from "./stamp-thumbnail.module.css";

const ASPECT_RATIO_STYLE = {
  "--stamp-aspect-ratio": `${STAMP_WIDTH} / ${STAMP_HEIGHT}`,
} as CSSProperties;

// "unknown" never hides the picture: before hydration a cached image may already be painted.
type ThumbnailStatus = "unknown" | "loading" | "loaded" | "failed";

type StampThumbnailProps = {
  stamp: Pick<Stamp, "thumbnailUrl"> & { design: Pick<StampDesign, "backgroundColor" | "texts" | "border"> };
  isOutlined?: boolean;
  onError?: () => void;
};

export function StampThumbnail({ stamp, isOutlined = false, onError }: StampThumbnailProps) {
  const [status, setStatus] = useState<ThumbnailStatus>("unknown");
  const pictureRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (pictureRef.current?.complete === false) {
      setStatus((current) => (current === "unknown" ? "loading" : current));
    }
  }, []);

  function handleLoad() {
    setStatus("loaded");
  }

  function handleError() {
    setStatus("failed");
    onError?.();
  }

  return (
    <span
      className={styles.thumbnail}
      data-status={status}
      data-bordered={stamp.design.border || isOutlined ? "" : undefined}
      style={ASPECT_RATIO_STYLE}
    >
      <svg
        className={styles.placeholder}
        viewBox={`0 0 ${STAMP_WIDTH} ${STAMP_HEIGHT}`}
        aria-hidden="true"
      >
        <path d={STAMP_OUTLINE_PATH} fill={stamp.design.backgroundColor} />
      </svg>
      <Image
        ref={pictureRef}
        className={styles.picture}
        src={stamp.thumbnailUrl}
        alt={getStampLabel(stamp.design)}
        width={STAMP_THUMBNAIL_WIDTH}
        height={STAMP_THUMBNAIL_HEIGHT}
        unoptimized
        onLoad={handleLoad}
        onError={handleError}
      />
    </span>
  );
}
