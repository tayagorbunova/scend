"use client";

import type { Stamp } from "@scend/contracts";
import Link from "next/link";
import type { CSSProperties } from "react";
import { FRAGRANCE_ROUTE } from "@/lib/routes";
import { getTiltDirection } from "@/lib/get-tilt-direction";
import { StampThumbnail } from "@/components/stamp-thumbnail/stamp-thumbnail";
import { useHoverPausedAfterNavigation } from "./use-hover-paused-after-navigation";
import { useNearViewportMarker } from "@/lib/use-near-viewport-marker";
import styles from "./stamp-grid.module.css";
import tiltStyles from "../../styles/stamp-tilt.module.css";

type StampGridProps = {
  stamps: Stamp[];
};

function getTransitionNameStyle(id: Stamp["id"]) {
  return { "--collection-stamp-name": `collection-stamp-${id}` } as CSSProperties;
}

export function StampGrid({ stamps }: StampGridProps) {
  const markNearViewport = useNearViewportMarker();
  const isHoverPaused = useHoverPausedAfterNavigation();

  return (
    <ul className={styles.grid} data-hover-paused={isHoverPaused}>
      {stamps.map((stamp) => (
        <li key={stamp.id} className={styles.item}>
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
