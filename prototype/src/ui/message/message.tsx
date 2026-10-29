import type { PropsWithChildren } from "react";
import { AlertIcon } from "../icons";
import styles from "./message.module.css";

type MessageProps = PropsWithChildren<{
  kind: "status" | "alert";
}>;

export function Message({ kind, children }: MessageProps) {
  if (kind === "alert") {
    return (
      <p role="alert" className={styles.alert}>
        <span className={styles.icon}>
          <AlertIcon />
        </span>
        <span className={styles.text}>{children}</span>
      </p>
    );
  }

  return (
    <p role="status" className={styles.status}>
      {children}
    </p>
  );
}
