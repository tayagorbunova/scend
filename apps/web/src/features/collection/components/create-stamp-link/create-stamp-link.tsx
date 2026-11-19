"use client";

import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import { ViewTransition, type CSSProperties } from "react";
import { StampEdge } from "@/components/stamp-edge/stamp-edge";
import { usePanelHref } from "@/lib/panel/use-panel";
import { STAMP_OUTLINE_PATH } from "@/lib/stamp-outline-path";
import { AppLink } from "@/ui/app-link";
import styles from "./create-stamp-link.module.css";
import tiltStyles from "../../styles/stamp-tilt.module.css";

const STAMP_VIEW_BOX = `0 0 ${STAMP_WIDTH} ${STAMP_HEIGHT}`;

const ASPECT_RATIO_STYLE = {
  "--stamp-aspect-ratio": `${STAMP_WIDTH} / ${STAMP_HEIGHT}`,
} as CSSProperties;

export function CreateStampLink() {
  const panelHref = usePanelHref();

  return (
    <ViewTransition enter="collection-create-in" exit="collection-create-out" default="none">
      <AppLink
        href={panelHref({ kind: "new-stamp" })}
        className={`${tiltStyles.tilt} ${styles.createStampLink}`}
        style={ASPECT_RATIO_STYLE}
      >
        <svg className={styles.shape} viewBox={STAMP_VIEW_BOX} aria-hidden="true">
          <path className={styles.paper} d={STAMP_OUTLINE_PATH} />
        </svg>
        <span className={styles.edge}>
          <StampEdge />
        </span>
        <svg className={styles.shape} viewBox={STAMP_VIEW_BOX} aria-hidden="true">
          <path className={styles.outline} d={STAMP_OUTLINE_PATH} />
        </svg>
        <span className={styles.frame} aria-hidden="true" />
        <svg className={styles.plus} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 4v16M4 12h16" />
        </svg>
        Create a Scend
      </AppLink>
    </ViewTransition>
  );
}
