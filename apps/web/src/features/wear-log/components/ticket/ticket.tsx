import type { PropsWithChildren, ReactNode } from "react";
import styles from "./ticket.module.css";

type TicketProps = PropsWithChildren<{
  stub: ReactNode;
}>;

export function Ticket({ stub, children }: TicketProps) {
  return (
    <div className={styles.ticket}>
      <span className={styles.outline} aria-hidden="true" />
      <div className={styles.content}>{children}</div>
      <div className={styles.stub}>{stub}</div>
    </div>
  );
}
