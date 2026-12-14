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
import { useEffect, useRef, useState, type ComponentProps } from "react";
import { StampOutline } from "../stamp-outline/stamp-outline";
import { getStampLabel } from "./get-stamp-label";
import { getStampOutlinePath } from "@/lib/stamp-outline";
import styles from "./stamp-thumbnail.module.css";

type ThumbnailStatus = "unknown" | "loading" | "loaded" | "failed";

type StampThumbnailProps = {
  stamp: Pick<Stamp, "thumbnailUrl"> & {
    design: Pick<StampDesign, "backgroundColor" | "edge" | "frame" | "texts">;
  };
  isOutlined?: boolean;
  fetchPriority?: ComponentProps<typeof Image>["fetchPriority"];
  onError?: () => void;
};

export function StampThumbnail({
  stamp,
  isOutlined = false,
  fetchPriority,
  onError,
}: StampThumbnailProps) {
  const [status, setStatus] = useState<ThumbnailStatus>("unknown");
  const pictureRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (pictureRef.current?.complete === false) {
      setStatus((current) => (current === "unknown" ? "loading" : current));
    }
  }, []);

  function handleError() {
    setStatus("failed");
    onError?.();
  }

  return (
    <span className={styles.thumbnail} data-status={status}>
      <svg
        className={styles.placeholder}
        viewBox={`0 0 ${STAMP_WIDTH} ${STAMP_HEIGHT}`}
        aria-hidden="true"
      >
        <path d={getStampOutlinePath(stamp.design.edge)} fill={stamp.design.backgroundColor} />
      </svg>
      <Image
        ref={pictureRef}
        className={styles.picture}
        src={stamp.thumbnailUrl}
        alt={getStampLabel(stamp.design)}
        width={STAMP_THUMBNAIL_WIDTH}
        height={STAMP_THUMBNAIL_HEIGHT}
        unoptimized
        fetchPriority={fetchPriority}
        onLoad={() => setStatus("loaded")}
        onError={handleError}
      />
      {(stamp.design.frame || isOutlined) && (
        <span className={styles.stampOutline}>
          <StampOutline edge={stamp.design.edge} />
        </span>
      )}
    </span>
  );
}
