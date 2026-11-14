"use client";

import { useRef, type ReactNode } from "react";
import { useFocusWhenRequested } from "@/lib/focus-after-navigation";
import { countStamps } from "../../helpers/count-stamps";
import styles from "../../styles/folder-header.module.css";

export const FOLDER_TITLE_FOCUS = "folder-title";

type FolderHeaderProps = {
  title: string;
  total: number;
  question?: string;
  actions?: ReactNode;
};

export function FolderHeader({ title, total, question, actions }: FolderHeaderProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  let noteClass = styles.count;
  let note = countStamps(total);

  if (question) {
    noteClass = styles.question;
    note = question;
  }

  useFocusWhenRequested(FOLDER_TITLE_FOCUS, titleRef);

  return (
    <div className={styles.header}>
      <h2 ref={titleRef} className={styles.title} tabIndex={-1}>
        {title}
      </h2>
      <div className={styles.row}>
        <p className={noteClass} role="status">
          {note}
        </p>
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
    </div>
  );
}
