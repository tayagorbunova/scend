"use client";

import { useEffect, useId, useRef } from "react";
import { HISTORY_ROUTE } from "@/lib/routes";
import { IconButtonLink } from "@/ui/icon-button-link";
import { CloseIcon } from "@/ui/icons";
import styles from "./empty-wear-panel.module.css";

const TITLES = {
  new: "New wear",
  edit: "Edit wear",
};

type EmptyWearPanelProps = {
  kind: keyof typeof TITLES;
};

export function EmptyWearPanel({ kind }: EmptyWearPanelProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const headingId = useId();

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section className={styles.panel} aria-labelledby={headingId}>
      <h2 ref={headingRef} id={headingId} className={styles.title} tabIndex={-1}>
        {TITLES[kind]}
      </h2>
      <IconButtonLink href={HISTORY_ROUTE} label="Close">
        <CloseIcon />
      </IconButtonLink>
    </section>
  );
}
