"use client";

import type { Stamp } from "@scend/contracts";
import { useId, type CSSProperties } from "react";
import { StampThumbnail } from "@/components/stamp-thumbnail/stamp-thumbnail";
import { usePageHref } from "@/lib/panel/use-panel";
import { COLLECTION_ROUTE } from "@/lib/routes";
import { AppLink, useLinkStatus } from "@/ui/app-link";
import { FOLDER_TRANSITION } from "../folder-transition/folder-transition";
import styles from "./folder-envelope.module.css";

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

type FolderEnvelopeProps = {
  name: string;
  total: number;
  stamps: Stamp[];
  href: string;
  transitionName: string;
  tint?: string;
  isOpen: boolean;
};

function getStampStyle(index: number, count: number) {
  const spread = count > 1 ? index / (count - 1) : 0.5;
  const left = SCATTER_LEFT + spread * (SCATTER_RIGHT - SCATTER_LEFT);

  return {
    "--folder-envelope-stamp-index": index,
    "--folder-envelope-stamp-left": `${left}%`,
    "--folder-envelope-stamp-top": `${SCATTER_TOP[index]}%`,
    "--folder-envelope-stamp-rotation": `${SCATTER_ROTATION[index]}deg`,
    "--folder-envelope-rotation-scale": count / SCATTER_ROTATION.length,
  } as CSSProperties;
}

type FrostedPaperProps = {
  path: string;
  className?: string;
};

function FrostedPaper({ path, className }: FrostedPaperProps) {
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

type EnvelopeFrameProps = Pick<FolderEnvelopeProps, "stamps" | "isOpen"> & {
  isPending: boolean;
};

function EnvelopeFrame({ stamps, isOpen, isPending }: EnvelopeFrameProps) {
  return (
    <span
      className={styles.frame}
      data-open={isOpen || undefined}
      data-pending={isPending || undefined}
    >
      <span className={styles.drawingBox}>
        <svg className={styles.drawing} viewBox={VIEW_BOX} aria-hidden="true">
          <path className={styles.edge} d={BODY} />
        </svg>
        <span className={styles.stamps} aria-hidden="true">
          {stamps.map((stamp, index) => (
            <span
              key={stamp.id}
              className={styles.stamp}
              style={getStampStyle(index, stamps.length)}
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
  );
}

type LinkedEnvelopeFrameProps = Pick<FolderEnvelopeProps, "stamps" | "isOpen">;

function LinkedEnvelopeFrame({ stamps, isOpen }: LinkedEnvelopeFrameProps) {
  const { pending } = useLinkStatus();
  const isOpenAfterClick = isOpen !== pending;

  return <EnvelopeFrame stamps={stamps} isOpen={isOpenAfterClick} isPending={pending} />;
}

export function FolderEnvelope({
  name,
  total,
  stamps,
  href,
  transitionName,
  tint,
  isOpen,
}: FolderEnvelopeProps) {
  const style = {
    "--folder-envelope-transition-name": transitionName,
    "--folder-envelope-tint": tint,
  } as CSSProperties;
  const pageHref = usePageHref();
  let linkHref = pageHref(href);
  let current: "page" | undefined;

  if (isOpen) {
    linkHref = pageHref(COLLECTION_ROUTE);
    current = "page";
  }

  return (
    <div className={styles.envelope} style={style}>
      <AppLink
        href={linkHref}
        transitionTypes={[FOLDER_TRANSITION]}
        className={styles.body}
        aria-current={current}
      >
        <LinkedEnvelopeFrame stamps={stamps} isOpen={isOpen} />
        <span className={styles.label}>
          <span className={styles.name}>{name}</span> {total}
        </span>
      </AppLink>
    </div>
  );
}

type MakingEnvelopeProps = Pick<FolderEnvelopeProps, "name" | "total" | "stamps" | "tint"> & {
  isNew: boolean;
};

export function MakingEnvelope({ name, total, stamps, tint, isNew }: MakingEnvelopeProps) {
  const style = { "--folder-envelope-tint": tint } as CSSProperties;

  return (
    <div
      className={`${styles.envelope} ${styles.making}`}
      style={style}
      data-new={isNew || undefined}
    >
      <div className={styles.body}>
        <EnvelopeFrame stamps={stamps} isOpen={false} isPending={false} />
        <span className={styles.label}>
          <span className={styles.name}>{name}</span>
          <span className={styles.count}>{total}</span>
        </span>
      </div>
    </div>
  );
}
