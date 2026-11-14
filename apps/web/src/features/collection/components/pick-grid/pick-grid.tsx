"use client";

import type { Stamp } from "@scend/contracts";
import type { CSSProperties } from "react";
import { StampThumbnail } from "@/components/stamp-thumbnail/stamp-thumbnail";
import { getTiltDirection } from "@/lib/get-tilt-direction";
import { useNearViewportMarker } from "@/lib/use-near-viewport-marker";
import columnStyles from "../../styles/stamp-columns.module.css";
import tiltStyles from "../../styles/stamp-tilt.module.css";
import styles from "./pick-grid.module.css";

type PickGridProps = {
  stamps: Stamp[];
  query: string;
  pickedIds: Stamp["id"][];
  isDisabled: boolean;
  onToggle: (id: Stamp["id"]) => void;
};

function getSlotStyle(index: number) {
  return { "--collection-slot-name": `collection-slot-${index}` } as CSSProperties;
}

export function PickGrid({ stamps, query, pickedIds, isDisabled, onToggle }: PickGridProps) {
  const markNearViewport = useNearViewportMarker();
  const trimmedQuery = query.trim();

  if (stamps.length === 0 && trimmedQuery) {
    return <p className={styles.empty}>No stamps match “{trimmedQuery}”.</p>;
  }

  if (stamps.length === 0) {
    return <p className={styles.empty}>No saved stamps in your collection yet.</p>;
  }

  return (
    <ul className={columnStyles.grid} aria-label="Your stamps">
      {stamps.map((stamp, index) => (
        <li key={stamp.id} className={columnStyles.item}>
          <button
            ref={markNearViewport}
            type="button"
            className={`${styles.stamp} ${tiltStyles.tilt}`}
            style={getSlotStyle(index)}
            data-tilt={getTiltDirection(stamp.id)}
            aria-pressed={pickedIds.includes(stamp.id)}
            disabled={isDisabled}
            onClick={() => onToggle(stamp.id)}
          >
            <StampThumbnail stamp={stamp} />
          </button>
        </li>
      ))}
    </ul>
  );
}
