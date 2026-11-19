"use client";

import { useEffect, useRef } from "react";
import { usePanelHref } from "@/lib/panel/use-panel";
import { ButtonLink } from "@/ui/button-link";
import { DocumentTitle } from "@/components/document-title/document-title";
import styles from "./stamp-not-found.module.css";

export function StampNotFound() {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const panelHref = usePanelHref();

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className={styles.notFound}>
      <DocumentTitle>Stamp not found</DocumentTitle>
      <h1 ref={headingRef} className={styles.title} tabIndex={-1}>
        This stamp doesn’t exist
      </h1>
      <ButtonLink href={panelHref(null)}>Close</ButtonLink>
    </div>
  );
}
