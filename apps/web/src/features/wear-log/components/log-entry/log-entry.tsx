import type { Stamp, Wear } from "@scend/contracts";
import { formatDay } from "../../helpers/format-day";
import { formatNames, listNames } from "../../helpers/format-names";
import { listAnswers } from "../../helpers/list-answers";
import { StripDate } from "../strip-date/strip-date";
import { TicketLink } from "../ticket-link/ticket-link";
import { PlaceholderBar, TicketPlaceholder } from "../ticket-placeholder/ticket-placeholder";
import { WearTags } from "../wear-tags/wear-tags";
import styles from "./log-entry.module.css";

type LogEntryProps = {
  wear: Wear;
  stamps: Stamp[];
  fragranceId: Stamp["id"];
  href: string;
};

export function LogEntry({ wear, stamps, fragranceId, href }: LogEntryProps) {
  const names = stamps.map((stamp) => stamp.fragrance.name);
  const others = stamps
    .filter((stamp) => stamp.id !== fragranceId)
    .map((stamp) => stamp.fragrance.name);
  const isBare = others.length === 0 && listAnswers(wear).length === 0 && !wear.note;

  return (
    <TicketLink
      shape="strip"
      stub={<StripDate wornOn={wear.wornOn} />}
      href={href}
      label={`Edit wear of ${listNames(names)}, ${formatDay(wear.wornOn)}`}
    >
      <div className={styles.body}>
        {others.length > 0 && <p className={styles.names}>Layered with {formatNames(others)}</p>}
        {isBare && <p className={styles.names}>Worn</p>}
        <WearTags wear={wear} />
        {wear.note && <p className={styles.note}>“{wear.note}”</p>}
      </div>
    </TicketLink>
  );
}

export function LogEntrySkeleton() {
  return (
    <TicketPlaceholder shape="strip" stub={<PlaceholderBar className={styles.skeletonDate} />}>
      <div className={styles.body}>
        <PlaceholderBar className={styles.skeletonLine} />
        <PlaceholderBar className={styles.skeletonLineShort} />
      </div>
    </TicketPlaceholder>
  );
}
