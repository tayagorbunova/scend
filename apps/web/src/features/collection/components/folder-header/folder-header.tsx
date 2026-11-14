import type { ReactNode } from "react";
import { countStamps } from "./count-stamps";
import styles from "./folder-header.module.css";

type FolderHeaderProps = {
  title: string;
  total: number;
  question?: string;
  actions?: ReactNode;
};

export function FolderHeader({ title, total, question, actions }: FolderHeaderProps) {
  let noteClass = styles.count;
  let note = countStamps(total);

  if (question) {
    noteClass = styles.question;
    note = question;
  }

  return (
    <div className={styles.header}>
      <h2 className={styles.title}>{title}</h2>
      <div className={styles.row}>
        <p className={noteClass} role="status">
          {note}
        </p>
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
    </div>
  );
}
