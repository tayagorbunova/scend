import type { PropsWithChildren } from "react";
import styles from "./editor-panel.module.css";

export function EditorPanel({ children }: PropsWithChildren) {
  return <div className={styles.panel}>{children}</div>;
}
