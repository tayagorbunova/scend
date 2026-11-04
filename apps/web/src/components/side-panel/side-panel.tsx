import { ViewTransition, type PropsWithChildren } from "react";
import styles from "./side-panel.module.css";
import "./side-panel-transitions.css";

export function SidePanel({ children }: PropsWithChildren) {
  return (
    <ViewTransition enter="side-panel-rise" exit="side-panel-sink" default="none">
      <div className={styles.panel}>{children}</div>
    </ViewTransition>
  );
}
