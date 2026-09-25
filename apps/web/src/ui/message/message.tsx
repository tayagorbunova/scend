import type { PropsWithChildren } from "react";
import styles from "./message.module.css";

type MessageProps = PropsWithChildren<{
  kind: "status" | "alert";
}>;

export default function Message({ kind, children }: MessageProps) {
  return (
    <p role={kind} className={styles[kind]}>
      {children}
    </p>
  );
}
