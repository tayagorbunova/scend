"use client";

import { useEffect, useRef } from "react";
import { usePanelHref } from "@/lib/panel/use-panel";
import { Button } from "@/ui/button";
import { ButtonLink } from "@/ui/button-link";
import { PageTitle } from "@/components/page-title/page-title";
import styles from "./panel-error.module.css";

type PanelErrorProps = {
  onRetry: () => void;
};

export function PanelError({ onRetry }: PanelErrorProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const panelHref = usePanelHref();

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className={styles.error}>
      <PageTitle>Something went wrong</PageTitle>
      <h1 ref={headingRef} className={styles.title} tabIndex={-1}>
        This couldn’t be opened
      </h1>
      <p>Something went wrong. Please try again.</p>
      <div className={styles.actions}>
        <Button onPress={onRetry}>Try again</Button>
        <ButtonLink href={panelHref(null)} variant="secondary">
          Close
        </ButtonLink>
      </div>
    </div>
  );
}
