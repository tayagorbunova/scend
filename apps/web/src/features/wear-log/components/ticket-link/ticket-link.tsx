import type { ComponentProps } from "react";
import { AppLink } from "@/ui/app-link";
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
      <AppLink href={href} className={styles.link} aria-label={label} />
    </div>
  );
}
