import { ViewTransition, type PropsWithChildren } from "react";
import styles from "./collection-panel.module.css";
import "./collection-panel-transitions.css";

export function CollectionPanel({ children }: PropsWithChildren) {
  return (
    <ViewTransition enter="collection-panel-rise" exit="collection-panel-sink" default="none">
      <div className={styles.panel}>{children}</div>
    </ViewTransition>
  );
}
