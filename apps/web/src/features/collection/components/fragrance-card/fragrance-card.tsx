"use client";

import { STAMP_HEIGHT, STAMP_WIDTH, type Stamp } from "@scend/contracts";
import { useEffect, useId, useRef, type CSSProperties, type PropsWithChildren } from "react";
import { usePanelHref } from "@/lib/panel/use-panel";
import { useStampDeletion } from "@/lib/stamps/use-stamp-deletion";
import { IconButtonLink } from "@/ui/icon-button-link";
import { ArrowLeftIcon, PencilIcon } from "@/ui/icons";
import { DeleteStampButton } from "@/components/delete-stamp-button/delete-stamp-button";
import { StampThumbnail } from "@/components/stamp-thumbnail/stamp-thumbnail";
import { isLightColour } from "../../helpers/is-light-colour";
import { CONCENTRATION_LABELS } from "./concentration-labels";
import styles from "./fragrance-card.module.css";

type FragranceCardProps = PropsWithChildren<{
  stamp: Pick<Stamp, "id" | "design" | "thumbnailUrl" | "fragrance">;
}>;

export function FragranceCard({ stamp, children }: FragranceCardProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const headingId = useId();
  const panelHref = usePanelHref();
  const { concentration } = stamp.fragrance;
  const isLight = isLightColour(stamp.design.backgroundColor);
  const deletion = useStampDeletion(stamp.id);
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
      data-light={isLight || undefined}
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
        <IconButtonLink
          href={panelHref(null)}
          label="Back to collection"
          variant="paper"
          size="key"
          tooltipPlacement="bottom"
        >
          <ArrowLeftIcon />
        </IconButtonLink>
        <div className={styles.actions}>
          <IconButtonLink
            href={panelHref({ kind: "stamp", id: stamp.id })}
            label="Edit stamp"
            variant="paper"
            size="key"
            tooltipPlacement="bottom"
          >
            <PencilIcon />
          </IconButtonLink>
          <DeleteStampButton
            id={stamp.id}
            deletion={deletion}
            size="key"
            tooltipPlacement="bottom"
            placement="bottom end"
          />
        </div>
      </div>
      {children}
    </article>
  );
}
