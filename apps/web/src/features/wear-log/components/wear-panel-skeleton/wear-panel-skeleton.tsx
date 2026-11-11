import { VisuallyHidden } from "@/ui/visually-hidden";
import { Ticket } from "../ticket/ticket";
import styles from "./wear-panel-skeleton.module.css";

const QUESTION_ROWS = 3;

export function WearPanelSkeleton() {
  return (
    <div className={styles.skeleton} aria-busy="true">
      <VisuallyHidden role="status">Loading this wear</VisuallyHidden>
      <div aria-hidden="true">
        <Ticket stub={<span className={styles.date} />}>
          <div className={styles.ticket}>
            <span className={styles.stamp} />
            <span className={styles.lines}>
              <span className={styles.line} />
              <span className={styles.lineShort} />
            </span>
          </div>
        </Ticket>
      </div>
      <div className={styles.questions} aria-hidden="true">
        {Array.from({ length: QUESTION_ROWS }, (_, index) => (
          <span key={index} className={styles.question}>
            <span className={styles.label} />
            <span className={styles.chips} />
          </span>
        ))}
      </div>
    </div>
  );
}
