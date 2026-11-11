import type { ReactNode } from "react";
import styles from "./wear-panel-message.module.css";

type WearPanelMessageProps = {
  title: string;
  text: string;
  action: ReactNode;
};

export function WearPanelMessage({ title, text, action }: WearPanelMessageProps) {
  return (
    <div className={styles.message}>
      <p className={styles.title}>{title}</p>
      <p className={styles.text}>{text}</p>
      {action}
    </div>
  );
}
