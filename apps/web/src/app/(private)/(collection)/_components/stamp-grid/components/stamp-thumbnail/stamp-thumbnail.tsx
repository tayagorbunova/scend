"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  STAMP_HEIGHT,
  STAMP_THUMBNAIL_HEIGHT,
  STAMP_THUMBNAIL_WIDTH,
  STAMP_WIDTH,
  type Stamp,
} from "@scend/contracts";
import { STAMP_OUTLINE_PATH } from "@/lib/stamp-outline-path";
import { getStampLabel } from "../../get-stamp-label";
import styles from "./stamp-thumbnail.module.css";

type ThumbnailStatus = "unknown" | "loading" | "loaded" | "failed";

type StampThumbnailProps = {
  stamp: Pick<Stamp, "design" | "thumbnailUrl">;
};

export default function StampThumbnail({ stamp }: StampThumbnailProps) {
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
  }

  return (
    <span className={styles.thumbnail} data-status={status}>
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
