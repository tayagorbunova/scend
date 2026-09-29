import { ViewTransition, type PropsWithChildren } from "react";
import styles from "./editor-layout.module.css";

export default function EditorLayout({ children }: PropsWithChildren) {
  return (
    <ViewTransition enter="collection-panel-rise" exit="collection-panel-sink" default="none">
      <div className={styles.panel} data-editor-panel>
        {children}
      </div>
    </ViewTransition>
  );
}
