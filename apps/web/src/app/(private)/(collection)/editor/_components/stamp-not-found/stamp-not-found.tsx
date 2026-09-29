import { ButtonLink } from "@/ui/button-link";
import styles from "./stamp-not-found.module.css";

export default function StampNotFound() {
  return (
    <div className={styles.notFound}>
      <h1 className={styles.title}>This stamp doesn’t exist</h1>
      <ButtonLink href="/collection">Back to your collection</ButtonLink>
    </div>
  );
}
