import type { PropsWithChildren } from "react";
import styles from "./editor-layout.module.css";

export default function EditorLayout({ children }: PropsWithChildren) {
  return <div className={styles.panel}>{children}</div>;
}
