import type { DiaryEntry } from "@scend/contracts";
import type { ReactNode } from "react";
import { Button } from "@/ui/button";
import { Message } from "@/ui/message";
import { VisuallyHidden } from "@/ui/visually-hidden";
import styles from "./diary-entries.module.css";

const SKELETON_ENTRIES = 2;

type DiaryEntriesProps = {
  status: "pending" | "error" | "success";
  entries: DiaryEntry[];
  onRetry: () => void;
  editing: { id: DiaryEntry["id"]; isOpen: boolean } | null;
  renderEntry: (entry: DiaryEntry) => ReactNode;
};

export function DiaryEntries({
  status,
  entries,
  onRetry,
  editing,
  renderEntry,
}: DiaryEntriesProps) {
  function getEditingState(entry: DiaryEntry) {
    if (editing?.id !== entry.id) {
      return undefined;
    }

    return editing.isOpen ? "open" : "closed";
  }

  if (status === "pending") {
    return (
      <>
        <VisuallyHidden role="status">Loading your diary</VisuallyHidden>
        <div className={styles.skeleton} aria-hidden="true">
          {Array.from({ length: SKELETON_ENTRIES }, (_, index) => (
            <div key={index} className={styles.skeletonEntry}>
              <span className={`${styles.line} ${styles.dateLine}`} />
              <span className={styles.line} />
              <span className={`${styles.line} ${styles.shortLine}`} />
            </div>
          ))}
        </div>
      </>
    );
  }

  if (status === "error") {
    return (
      <div className={styles.problem}>
        <Message kind="alert">Couldn&apos;t load your diary.</Message>
        <Button variant="text" onPress={onRetry}>
          Try again
        </Button>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <p className={styles.empty}>Nothing here yet. Write how it smells today, or add a photo.</p>
    );
  }

  return (
    <ol className={styles.entries}>
      {entries.map((entry) => (
        <li key={entry.id} className={styles.item} data-editing={getEditingState(entry)}>
          {renderEntry(entry)}
        </li>
      ))}
    </ol>
  );
}
