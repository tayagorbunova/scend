"use client";

import type { CSSProperties } from "react";
import type { Stamp } from "@scend/contracts";
import { GuardedLink } from "../leave-guard";
import { StampThumbnail } from "./components";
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
            <StampThumbnail stamp={stamp} />
          </GuardedLink>
        </li>
      ))}
    </ul>
  );
}
