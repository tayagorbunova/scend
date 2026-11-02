import type { PropsWithChildren } from "react";
import styles from "./visually-hidden.module.css";

type VisuallyHiddenProps = PropsWithChildren<{
  id?: string;
  role?: "status";
}>;

export function VisuallyHidden({ id, role, children }: VisuallyHiddenProps) {
  return (
    <span id={id} role={role} className={styles.hidden}>
      {children}
    </span>
  );
}
