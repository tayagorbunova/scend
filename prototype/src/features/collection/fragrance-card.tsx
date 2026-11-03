"use client";

import { STAMP_HEIGHT, STAMP_WIDTH, type Stamp } from "@scend/contracts";
import { useEffect, useId, useRef, type CSSProperties } from "react";
import { COLLECTION_ROUTE, EDITOR_ROUTE } from "@/lib/routes";
import { ScendDiary } from "@/lab/scend-diary/scend-diary";
import { IconButtonLink } from "@/ui/icon-button-link";
import { ArrowLeftIcon, PencilIcon } from "@/ui/icons";
import { StampThumbnail } from "./stamp-thumbnail";
import { CONCENTRATION_LABELS } from "./concentration-labels";
import styles from "./fragrance-card.module.css";

type FragranceCardProps = {
  stamp: Pick<Stamp, "id" | "design" | "thumbnailUrl" | "fragrance">;
};

export function FragranceCard({ stamp }: FragranceCardProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const headingId = useId();
  const { concentration } = stamp.fragrance;
  const style = {
    "--fragrance-card-band-source": stamp.design.backgroundColor,
    "--fragrance-card-stamp-ratio": STAMP_HEIGHT / STAMP_WIDTH,
  } as CSSProperties;

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <article className={styles.card} style={style} aria-labelledby={headingId}>
      <div className={styles.band} />
      <div className={styles.stamp}>
        <StampThumbnail stamp={stamp} />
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
        <IconButtonLink href={COLLECTION_ROUTE} label="Back to collection">
          <ArrowLeftIcon />
        </IconButtonLink>
        <IconButtonLink href={`${EDITOR_ROUTE}/${stamp.id}`} label="Edit stamp">
          <PencilIcon />
        </IconButtonLink>
      </div>
      <ScendDiary fragranceName={stamp.fragrance.name} />
    </article>
  );
}
