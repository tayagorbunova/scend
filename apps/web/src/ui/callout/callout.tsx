import type { PropsWithChildren } from "react";
import styles from "./callout.module.css";

type CalloutProps = PropsWithChildren<{
  placement: "top" | "bottom";
  align: "start" | "end";
  isOpen?: boolean;
}>;

export function Callout({ placement, align, isOpen = true, children }: CalloutProps) {
  const className = [styles.callout, styles[placement], styles[align], !isOpen && styles.closed]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={className} aria-hidden="true">
      <div className={styles.clip}>
        <p className={styles.bubble}>{children}</p>
      </div>
    </div>
  );
}
