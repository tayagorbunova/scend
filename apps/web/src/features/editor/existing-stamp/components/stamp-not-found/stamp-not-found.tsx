"use client";

import { useEffect, useRef } from "react";
import { COLLECTION_ROUTE } from "@/lib/routes";
import { ButtonLink } from "@/ui/button-link";
import styles from "./stamp-not-found.module.css";

export function StampNotFound() {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className={styles.notFound}>
      <h1 ref={headingRef} className={styles.title} tabIndex={-1}>
        This stamp doesn’t exist
      </h1>
      <ButtonLink href={COLLECTION_ROUTE}>Back to your collection</ButtonLink>
    </div>
  );
}
