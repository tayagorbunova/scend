import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import Link from "next/link";
import { ViewTransition, type CSSProperties } from "react";
import { EDITOR_ROUTE } from "@/lib/routes";
import { STAMP_OUTLINE_PATH } from "@/lib/stamp-outline-path";
import styles from "./create-stamp-link.module.css";
import tiltStyles from "../../styles/stamp-tilt.module.css";

const ASPECT_RATIO_STYLE = {
  "--stamp-aspect-ratio": `${STAMP_WIDTH} / ${STAMP_HEIGHT}`,
} as CSSProperties;

export function CreateStampLink() {
  return (
    <ViewTransition enter="collection-create-in" exit="collection-create-out" default="none">
      <Link
        href={EDITOR_ROUTE}
        className={`${tiltStyles.tilt} ${styles.createStampLink}`}
        style={ASPECT_RATIO_STYLE}
      >
        <svg
          className={styles.shape}
          viewBox={`0 0 ${STAMP_WIDTH} ${STAMP_HEIGHT}`}
          aria-hidden="true"
        >
          <path className={styles.paper} d={STAMP_OUTLINE_PATH} />
          <path className={styles.edge} d={STAMP_OUTLINE_PATH} />
          <path className={styles.outline} d={STAMP_OUTLINE_PATH} />
        </svg>
        <span className={styles.frame} aria-hidden="true" />
        <svg className={styles.plus} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 4v16M4 12h16" />
        </svg>
        Create a Scend
      </Link>
    </ViewTransition>
  );
}
