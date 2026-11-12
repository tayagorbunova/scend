"use client";

import type { Stamp } from "@scend/contracts";
import Link from "next/link";
import type { CSSProperties } from "react";
import { FRAGRANCE_ROUTE } from "@/lib/routes";
import { getTiltDirection } from "./get-tilt-direction";
import { StampThumbnail } from "./stamp-thumbnail";
import { useHoverPausedAfterNavigation } from "./use-hover-paused-after-navigation";
import { useNearViewportMarker } from "./use-near-viewport-marker";
import styles from "./stamp-grid.module.css";
import tiltStyles from "./stamp-tilt.module.css";

type StampGridProps = {
  stamps: Stamp[];
};

function getTransitionNameStyle(id: Stamp["id"]) {
  return { "--collection-stamp-name": `collection-stamp-${id}` } as CSSProperties;
}

export function getSlotStyle(index: number) {
  return { "--collection-slot-name": `collection-slot-${index}` } as CSSProperties;
}

export function StampGrid({ stamps }: StampGridProps) {
  const markNearViewport = useNearViewportMarker();
  const isHoverPaused = useHoverPausedAfterNavigation();

  return (
    <ul className={styles.grid} data-hover-paused={isHoverPaused}>
      {stamps.map((stamp, index) => (
        <li key={stamp.id} className={styles.item} data-slot style={getSlotStyle(index)}>
          <Link
            ref={markNearViewport}
            href={`${FRAGRANCE_ROUTE}/${stamp.id}`}
            prefetch
            className={`${styles.link} ${tiltStyles.tilt}`}
            style={getTransitionNameStyle(stamp.id)}
            data-tilt={getTiltDirection(stamp.id)}
          >
            <StampThumbnail stamp={stamp} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
