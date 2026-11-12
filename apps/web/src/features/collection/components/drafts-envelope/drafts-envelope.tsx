"use client";

import type { Stamp } from "@scend/contracts";
import Link from "next/link";
import { useId, type CSSProperties } from "react";
import { StampThumbnail } from "@/components/stamp-thumbnail/stamp-thumbnail";
import { COLLECTION_ROUTE, DRAFTS_ROUTE } from "@/lib/routes";
import { FOLDER_TRANSITION } from "../folder-transition/folder-transition";
import styles from "./drafts-envelope.module.css";

const VIEW_BOX = "0 -100 240 265";
const BODY = "M3 0 H237 Q240 0 240 3 V162 Q240 165 237 165 H3 Q0 165 0 162 V3 Q0 0 3 0 Z";
const WING_LEFT = "M0 0 L46 48 C52 55 56 60 56 68 V82 C56 90 53 95 47 99 L0 165 Z";
const WING_RIGHT = "M240 0 L194 48 C188 55 184 60 184 68 V82 C184 90 187 95 193 99 L240 165 Z";
const BOTTOM = "M0 165 L52 72 C57 64 63 60 72 60 H168 C177 60 183 64 188 72 L240 165 Z";
const FLAP = "M0 0 L70 88 C86 102 154 102 170 88 L240 0 Z";
const CLIP_TRANSFORM = "scale(0.0041667 0.0037736) translate(0 100)";

const SCATTER_TOP = [26, 19, 28, 22, 30, 24];
const SCATTER_ROTATION = [-13, 9, -4, 6, -9, 12];
const SCATTER_LEFT = 13;
const SCATTER_RIGHT = 59;

type DraftsEnvelopeProps = {
  drafts: Stamp[];
  total: number;
  isOpen: boolean;
};

function getStampStyle(index: number, count: number) {
  const spread = count > 1 ? index / (count - 1) : 0.5;
  const left = SCATTER_LEFT + spread * (SCATTER_RIGHT - SCATTER_LEFT);

  return {
    "--drafts-envelope-stamp-index": index,
    "--drafts-envelope-stamp-left": `${left}%`,
    "--drafts-envelope-stamp-top": `${SCATTER_TOP[index]}%`,
    "--drafts-envelope-stamp-rotation": `${SCATTER_ROTATION[index]}deg`,
    "--drafts-envelope-rotation-scale": count / SCATTER_ROTATION.length,
  } as CSSProperties;
}

function FrostedPaper({ path, className }: { path: string; className?: string }) {
  const clipId = useId();

  return (
    <span className={`${styles.frost} ${className ?? ""}`}>
      <span className={styles.paper} style={{ clipPath: `url(#${clipId})` }} />
      <svg className={styles.drawing} viewBox={VIEW_BOX} aria-hidden="true">
        <clipPath id={clipId} clipPathUnits="objectBoundingBox">
          <path d={path} transform={CLIP_TRANSFORM} />
        </clipPath>
        <path className={styles.edge} d={path} />
      </svg>
    </span>
  );
}

export function DraftsEnvelope({ drafts, total, isOpen }: DraftsEnvelopeProps) {
  let href = DRAFTS_ROUTE;
  let current: "page" | undefined;

  if (isOpen) {
    href = COLLECTION_ROUTE;
    current = "page";
  }

  return (
    <div className={styles.envelope}>
      <Link
        href={href}
        transitionTypes={[FOLDER_TRANSITION]}
        className={styles.link}
        aria-current={current}
      >
        <span className={styles.frame}>
          <span className={styles.drawingBox}>
            <svg className={styles.drawing} viewBox={VIEW_BOX} aria-hidden="true">
              <path className={styles.edge} d={BODY} />
            </svg>
            <span className={styles.stamps} aria-hidden="true">
              {drafts.map((stamp, index) => (
                <span
                  key={stamp.id}
                  className={styles.stamp}
                  style={getStampStyle(index, drafts.length)}
                >
                  <span className={styles.tilt}>
                    <StampThumbnail stamp={stamp} fetchPriority="low" />
                  </span>
                </span>
              ))}
            </span>
            <FrostedPaper path={WING_LEFT} />
            <FrostedPaper path={WING_RIGHT} />
            <FrostedPaper path={BOTTOM} />
            <FrostedPaper path={FLAP} className={styles.flap} />
            <svg
              className={`${styles.drawing} ${styles.outline}`}
              viewBox={VIEW_BOX}
              aria-hidden="true"
            >
              <path d={BODY} />
            </svg>
          </span>
        </span>
        <span className={styles.label}>Drafts {total}</span>
      </Link>
    </div>
  );
}
