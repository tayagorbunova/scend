import { StampMark } from "../stamp-mark";
import { Wordmark } from "../wordmark";
import styles from "./logo.module.css";

export default function Logo() {
  return (
    <span className={styles.logo}>
      <span className={styles.stamp}>
        <StampMark />
      </span>
      <span className={styles.wordmark}>
        <Wordmark />
      </span>
    </span>
  );
}
