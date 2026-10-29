import type { PropsWithChildren } from "react";
import styles from "./visually-hidden.module.css";

type VisuallyHiddenProps = PropsWithChildren<{
  id?: string;
}>;

export function VisuallyHidden({ id, children }: VisuallyHiddenProps) {
  return (
    <span id={id} className={styles.hidden}>
      {children}
    </span>
  );
}
