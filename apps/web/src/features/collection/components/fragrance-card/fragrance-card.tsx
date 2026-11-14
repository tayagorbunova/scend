"use client";

import { STAMP_HEIGHT, STAMP_WIDTH, type Stamp } from "@scend/contracts";
import { useEffect, useId, useRef, type CSSProperties, type PropsWithChildren } from "react";
import { usePanelReturnHref } from "@/lib/panel/panel-return";
import { EDITOR_ROUTE } from "@/lib/routes";
import { IconButtonLink } from "@/ui/icon-button-link";
import { ArrowLeftIcon, PencilIcon } from "@/ui/icons";
import { StampThumbnail } from "@/components/stamp-thumbnail/stamp-thumbnail";
import { CONCENTRATION_LABELS } from "./concentration-labels";
import styles from "./fragrance-card.module.css";

type FragranceCardProps = PropsWithChildren<{
  stamp: Pick<Stamp, "id" | "design" | "thumbnailUrl" | "fragrance">;
}>;

export function FragranceCard({ stamp, children }: FragranceCardProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const headingId = useId();
  const returnHref = usePanelReturnHref();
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
        <IconButtonLink href={returnHref} label="Back to collection">
          <ArrowLeftIcon />
        </IconButtonLink>
        <IconButtonLink href={`${EDITOR_ROUTE}/${stamp.id}`} label="Edit stamp">
          <PencilIcon />
        </IconButtonLink>
      </div>
      {children}
    </article>
  );
}
