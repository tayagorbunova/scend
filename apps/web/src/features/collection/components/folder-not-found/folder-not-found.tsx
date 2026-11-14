import { COLLECTION_ROUTE } from "@/lib/routes";
import { ButtonLink } from "@/ui/button-link";
import styles from "./folder-not-found.module.css";

export function FolderNotFound() {
  return (
    <div className={styles.notFound}>
      <h2 className={styles.title}>This folder doesn’t exist</h2>
      <ButtonLink variant="secondary" href={COLLECTION_ROUTE}>
        Back to your collection
      </ButtonLink>
    </div>
  );
}
