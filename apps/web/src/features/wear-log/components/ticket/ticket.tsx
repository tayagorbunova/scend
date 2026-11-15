import type { PropsWithChildren, ReactNode } from "react";
import styles from "./ticket.module.css";

type TicketProps = PropsWithChildren<{
  stub: ReactNode;
  shape?: "full" | "strip";
}>;

export function Ticket({ stub, shape = "full", children }: TicketProps) {
  return (
    <div className={styles.ticket} data-shape={shape}>
      <span className={styles.outline} aria-hidden="true" />
      <div className={styles.content}>{children}</div>
      <div className={styles.stub}>{stub}</div>
    </div>
  );
}
