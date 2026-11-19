"use client";

import type { Stamp } from "@scend/contracts";
import { StampLink } from "../stamp-link/stamp-link";
import { useHoverPausedAfterNavigation } from "../../hooks/use-hover-paused-after-navigation";
import columnStyles from "../../styles/stamp-columns.module.css";

type StampGridProps = {
  stamps: Stamp[];
};

export function StampGrid({ stamps }: StampGridProps) {
  const isHoverPaused = useHoverPausedAfterNavigation();

  return (
    <ul className={columnStyles.grid}>
      {stamps.map((stamp, index) => (
        <li key={stamp.id} className={columnStyles.item}>
          <StampLink stamp={stamp} index={index} isHoverPaused={isHoverPaused} />
        </li>
      ))}
    </ul>
  );
}
