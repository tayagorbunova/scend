import Link from "next/link";
import type { ComponentProps } from "react";
import { Ticket } from "../ticket/ticket";
import styles from "./ticket-link.module.css";

type TicketLinkProps = ComponentProps<typeof Ticket> & {
  href: string;
  label: string;
};

export function TicketLink({ href, label, ...ticket }: TicketLinkProps) {
  return (
    <div className={styles.ticketLink}>
      <Ticket {...ticket} />
      <Link href={href} className={styles.link} aria-label={label} />
    </div>
  );
}
