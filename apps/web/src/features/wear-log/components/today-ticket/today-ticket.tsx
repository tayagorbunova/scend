"use client";

import { getLocalTimeZone, today } from "@internationalized/date";
import { TextLink } from "@/ui/text-link";
import { StripDate } from "../strip-date/strip-date";
import { Ticket } from "../ticket/ticket";
import styles from "./today-ticket.module.css";

type TodayTicketProps = {
  href: string;
};

export function TodayTicket({ href }: TodayTicketProps) {
  return (
    <div className={styles.today}>
      <Ticket shape="strip" stub={<StripDate wornOn={today(getLocalTimeZone()).toString()} />}>
        <p className={styles.prompt}>
          Wearing it today?
          <TextLink href={href}>Log it</TextLink>
        </p>
      </Ticket>
    </div>
  );
}
