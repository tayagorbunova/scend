import { COLLECTION_ROUTE } from "@/lib/routes";
import { Button } from "@/ui/button";
import { ButtonLink } from "@/ui/button-link";
import styles from "./stamp-error.module.css";

type StampErrorProps = {
  retry: () => void;
};

export function StampError({ retry }: StampErrorProps) {
  return (
    <div className={styles.error}>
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
