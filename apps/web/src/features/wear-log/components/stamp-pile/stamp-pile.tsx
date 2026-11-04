import type { Stamp } from "@scend/contracts";
import type { CSSProperties } from "react";
import { StampThumbnail } from "@/components/stamp-thumbnail/stamp-thumbnail";
import { getTiltDirection } from "@/lib/get-tilt-direction";
import styles from "./stamp-pile.module.css";

const SPREAD_IN_STAMP_WIDTHS = 0.15;

type StampPileProps = {
  stamps: Pick<Stamp, "id" | "thumbnailUrl" | "design">[];
};

function getTilt(firstStampId: Stamp["id"], index: number) {
  const firstTilt = getTiltDirection(firstStampId);

  if (index % 2 === 0) {
    return firstTilt;
  }

  return firstTilt === "right" ? "left" : "right";
}

export function StampPile({ stamps }: StampPileProps) {
  const step = stamps.length > 1 ? SPREAD_IN_STAMP_WIDTHS / (stamps.length - 1) : 0;
  const firstStampId = stamps[0]?.id ?? "";
  const style = { "--stamp-pile-spread": SPREAD_IN_STAMP_WIDTHS } as CSSProperties;

  return (
    <span className={styles.pile} style={style}>
      {stamps.map((stamp, index) => (
        <span
          key={stamp.id}
          className={styles.stamp}
          data-tilt={getTilt(firstStampId, index)}
          style={{ "--stamp-pile-offset": index * step } as CSSProperties}
        >
          <StampThumbnail stamp={stamp} />
        </span>
      ))}
    </span>
  );
}
