import { ViewTransition, type PropsWithChildren } from "react";
import styles from "./editor-panel.module.css";
import "./editor-transitions.css";

export function EditorPanel({ children }: PropsWithChildren) {
  return (
    <ViewTransition enter="editor-panel-rise" exit="editor-panel-sink" default="none">
      <div className={styles.panel}>{children}</div>
    </ViewTransition>
  );
}
