"use client";

import type { Stamp } from "@scend/contracts";
import Link from "next/link";
import type { CSSProperties } from "react";
import { getStampHref } from "@/lib/get-stamp-href";
import { getTiltDirection } from "@/lib/get-tilt-direction";
import { StampThumbnail } from "@/components/stamp-thumbnail/stamp-thumbnail";
import { useHoverPausedAfterNavigation } from "./use-hover-paused-after-navigation";
import { useNearViewportMarker } from "@/lib/use-near-viewport-marker";
import columnStyles from "../../styles/stamp-columns.module.css";
import styles from "./stamp-grid.module.css";
import tiltStyles from "../../styles/stamp-tilt.module.css";

type StampGridProps = {
  stamps: Stamp[];
};

function getTransitionNameStyle(id: Stamp["id"], index: number) {
  return {
    "--collection-stamp-name": `collection-stamp-${id}`,
    "--collection-slot-name": `collection-slot-${index}`,
  } as CSSProperties;
}

export function StampGrid({ stamps }: StampGridProps) {
  const markNearViewport = useNearViewportMarker();
  const isHoverPaused = useHoverPausedAfterNavigation();

  return (
    <ul className={`${columnStyles.grid} ${styles.grid}`} data-hover-paused={isHoverPaused}>
      {stamps.map((stamp, index) => (
        <li key={stamp.id} className={columnStyles.item}>
          <Link
            ref={markNearViewport}
            href={getStampHref(stamp)}
            prefetch
            className={`${styles.link} ${tiltStyles.tilt}`}
            style={getTransitionNameStyle(stamp.id, index)}
            data-tilt={getTiltDirection(stamp.id)}
          >
            <StampThumbnail stamp={stamp} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
