import { COLLECTION_ROUTE } from "@/lib/routes";
import { ButtonLink } from "@/ui/button-link";
import styles from "./stamp-message.module.css";

export function StampNotFound() {
  return (
    <div className={styles.message}>
      <h1 className={styles.title}>This stamp doesn’t exist</h1>
      <ButtonLink href={COLLECTION_ROUTE}>Back to your collection</ButtonLink>
    </div>
  );
}
