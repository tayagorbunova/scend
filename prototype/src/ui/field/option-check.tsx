import { CheckIcon } from "../icons";
import styles from "./field-popover.module.css";

export function OptionCheck() {
  return (
    <span className={styles.check}>
      <CheckIcon />
    </span>
  );
}
