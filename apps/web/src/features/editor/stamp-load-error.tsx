"use client";

import { COLLECTION_ROUTE } from "@/lib/routes";
import { Button } from "@/ui/button";
import { ButtonLink } from "@/ui/button-link";
import styles from "./stamp-message.module.css";

type StampLoadErrorProps = {
  retry: () => void;
};

export function StampLoadError({ retry }: StampLoadErrorProps) {
  return (
    <div className={styles.message}>
      <h1 className={styles.title}>This stamp couldn’t be opened</h1>
      <p>Something went wrong. Please try again.</p>
      <div className={styles.actions}>
        <Button onPress={retry}>Try again</Button>
        <ButtonLink href={COLLECTION_ROUTE} variant="secondary">
          Back to your collection
        </ButtonLink>
      </div>
    </div>
  );
}
