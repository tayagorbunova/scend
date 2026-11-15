import type { ComponentProps } from "react";
import { Ticket } from "../ticket/ticket";
import styles from "./ticket-placeholder.module.css";

type TicketPlaceholderProps = ComponentProps<typeof Ticket>;

type PlaceholderBarProps = {
  className: string | undefined;
};

export function PlaceholderBar({ className }: PlaceholderBarProps) {
  return <span className={`${styles.bar} ${className ?? ""}`} />;
}

export function TicketPlaceholder(props: TicketPlaceholderProps) {
  return (
    <li className={styles.placeholder} aria-hidden="true">
      <Ticket {...props} />
    </li>
  );
}
