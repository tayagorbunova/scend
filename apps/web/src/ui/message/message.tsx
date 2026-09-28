import type { PropsWithChildren } from "react";
import styles from "./message.module.css";

type MessageProps = PropsWithChildren<{
  kind: "status" | "alert";
}>;

function AlertIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="8.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 5.5V10.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="10" cy="14" r="1" fill="currentColor" />
    </svg>
  );
}

export default function Message({ kind, children }: MessageProps) {
  if (kind === "alert") {
    return (
      <p role="alert" className={styles.alert}>
        <AlertIcon />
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
