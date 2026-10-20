import type { Stamp } from "@scend/contracts";
import Link from "next/link";
import { EDITOR_ROUTE } from "@/lib/routes";
import { getTiltDirection } from "./get-tilt-direction";
import { StampThumbnail } from "./stamp-thumbnail";
import styles from "./stamp-grid.module.css";
import tiltStyles from "./stamp-tilt.module.css";

type StampGridProps = {
  stamps: Stamp[];
};

export function StampGrid({ stamps }: StampGridProps) {
  return (
    <ul className={styles.grid}>
      {stamps.map((stamp) => (
        <li key={stamp.id} className={styles.item}>
          <Link
            href={`${EDITOR_ROUTE}/${stamp.id}`}
            prefetch
            className={`${styles.link} ${tiltStyles.tilt}`}
            data-tilt={getTiltDirection(stamp.id)}
          >
            <StampThumbnail stamp={stamp} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
