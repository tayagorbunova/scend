"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { STAMP_THUMBNAIL_HEIGHT, STAMP_THUMBNAIL_WIDTH, type Stamp } from "@scend/contracts";
import { GuardedLink } from "../leave-guard";
import { getStampLabel } from "./get-stamp-label";
import { getTiltDirection } from "./get-tilt-direction";
import { useHoverPausedAfterNavigation, useNearViewportMarker } from "./hooks";
import styles from "./stamp-grid.module.css";

type StampGridProps = {
  stamps: Stamp[];
};

function getTransitionNameStyle(id: Stamp["id"]) {
  return { "--collection-stamp-name": `collection-stamp-${id}` } as CSSProperties;
}

export default function StampGrid({ stamps }: StampGridProps) {
  const markNearViewport = useNearViewportMarker();
  const isHoverPaused = useHoverPausedAfterNavigation();

  return (
    <ul className={styles.grid} data-hover-paused={isHoverPaused}>
      {stamps.map((stamp) => (
        <li key={stamp.id} className={styles.item}>
          <GuardedLink
            ref={markNearViewport}
            href={`/editor/${stamp.id}`}
            prefetch
            className={styles.link}
            style={getTransitionNameStyle(stamp.id)}
            data-tilt={getTiltDirection(stamp.id)}
          >
            <Image
              className={styles.picture}
              src={stamp.thumbnailUrl}
              alt={getStampLabel(stamp.design)}
              width={STAMP_THUMBNAIL_WIDTH}
              height={STAMP_THUMBNAIL_HEIGHT}
              unoptimized
            />
          </GuardedLink>
        </li>
      ))}
    </ul>
  );
}
