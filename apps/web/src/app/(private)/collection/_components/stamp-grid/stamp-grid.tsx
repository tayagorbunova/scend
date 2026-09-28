import Image from "next/image";
import Link from "next/link";
import { STAMP_THUMBNAIL_HEIGHT, STAMP_THUMBNAIL_WIDTH, type Stamp } from "@scend/contracts";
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
          <Link
            href={`/editor/${stamp.id}`}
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
          </Link>
        </li>
      ))}
    </ul>
  );
}
