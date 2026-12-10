"use client";

import { STAMP_HEIGHT, STAMP_WIDTH, type Stamp } from "@scend/contracts";
import { useEffect, useId, useRef, type CSSProperties } from "react";
import { COLLECTION_ROUTE, EDITOR_ROUTE } from "@/lib/routes";
import { CardTabs } from "@/lab/wear-log-card/card-tabs";
import { ArrowLeftIcon, PencilIcon } from "@/ui/icons";
import { DeleteStampKey, PaperKeyLink } from "./card-keys";
import { StampThumbnail } from "./stamp-thumbnail";
import { CONCENTRATION_LABELS } from "./concentration-labels";
import styles from "./fragrance-card.module.css";

const LIGHT_FROM = 0.8;

function oklabLightness(hex: string) {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  return 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
}

type FragranceCardProps = {
  stamp: Pick<Stamp, "id" | "design" | "thumbnailUrl" | "fragrance">;
};

export function FragranceCard({ stamp }: FragranceCardProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const headingId = useId();
  const { concentration } = stamp.fragrance;
  const isLight = oklabLightness(stamp.design.backgroundColor) >= LIGHT_FROM;
  const style = {
    "--fragrance-card-band-source": stamp.design.backgroundColor,
    "--fragrance-card-stamp-ratio": STAMP_HEIGHT / STAMP_WIDTH,
  } as CSSProperties;

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <article
      className={styles.card}
      style={style}
      aria-labelledby={headingId}
      data-light={isLight ? "" : undefined}
    >
      <div className={styles.band} />
      <div className={styles.stamp}>
        <StampThumbnail stamp={stamp} isOutlined={isLight} />
      </div>
      <header className={styles.header}>
        <h1 ref={headingRef} id={headingId} className={styles.name} tabIndex={-1}>
          {stamp.fragrance.name}
        </h1>
        <p className={styles.brand}>
          {stamp.fragrance.brand.name}
          {concentration !== "unknown" && ` · ${CONCENTRATION_LABELS[concentration]}`}
        </p>
      </header>
      <div className={styles.nav}>
        <PaperKeyLink href={COLLECTION_ROUTE} label="Back to collection">
          <ArrowLeftIcon />
        </PaperKeyLink>
        <div className={styles.actions}>
          <PaperKeyLink href={`${EDITOR_ROUTE}/${stamp.id}`} label="Edit stamp">
            <PencilIcon />
          </PaperKeyLink>
          <DeleteStampKey id={stamp.id} />
        </div>
      </div>
      <CardTabs stamp={stamp} />
    </article>
  );
}
