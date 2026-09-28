import Image from "next/image";
import { STAMP_THUMBNAIL_HEIGHT, STAMP_THUMBNAIL_WIDTH, type Stamp } from "@scend/contracts";
import { GuardedLink } from "../leave-guard";
import { getStampLabel } from "./get-stamp-label";
import { getTiltDirection } from "./get-tilt-direction";
import styles from "./stamp-grid.module.css";

type StampGridProps = {
  stamps: Stamp[];
};

export default function StampGrid({ stamps }: StampGridProps) {
  return (
    <ul className={styles.grid}>
      {stamps.map((stamp) => (
        <li key={stamp.id} className={styles.item}>
          <GuardedLink
            href={`/editor/${stamp.id}`}
            prefetch
            className={styles.link}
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
