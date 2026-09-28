import Link from "next/link";
import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import { STAMP_OUTLINE_PATH } from "@/lib/stamp-outline-path";
import styles from "./add-stamp-link.module.css";

export default function AddStampLink() {
  return (
    <Link href="/editor" prefetch className={styles.addStampLink}>
      <svg
        className={styles.nextStamp}
        viewBox={`0 0 ${STAMP_WIDTH} ${STAMP_HEIGHT}`}
        aria-hidden="true"
      >
        <path d={STAMP_OUTLINE_PATH} />
      </svg>
      <svg
        className={styles.outline}
        viewBox={`0 0 ${STAMP_WIDTH} ${STAMP_HEIGHT}`}
        aria-hidden="true"
      >
        <path d={STAMP_OUTLINE_PATH} />
      </svg>
      <svg className={styles.plus} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 4v16M4 12h16" />
      </svg>
      Create a Scend
    </Link>
  );
}
