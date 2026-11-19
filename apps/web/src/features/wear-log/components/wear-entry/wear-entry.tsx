import { STAMP_HEIGHT, STAMP_WIDTH, type Stamp, type Wear } from "@scend/contracts";
import type { CSSProperties } from "react";
import { usePanelHref } from "@/lib/panel/use-panel";
import { formatDay } from "../../helpers/format-day";
import { formatNames, listNames } from "../../helpers/format-names";
import { parseWornOn } from "../../helpers/parse-worn-on";
import { StampPile } from "../stamp-pile/stamp-pile";
import { TicketLink } from "../ticket-link/ticket-link";
import { PlaceholderBar, TicketPlaceholder } from "../ticket-placeholder/ticket-placeholder";
import { WearTags } from "../wear-tags/wear-tags";
import styles from "./wear-entry.module.css";

const WEEKDAY = new Intl.DateTimeFormat("en-GB", { weekday: "short" });

const MONTH = new Intl.DateTimeFormat("en-GB", { month: "short" });

type WearEntryProps = {
  wear: Wear;
  stamps: Stamp[];
};

function StubDate({ wornOn }: Pick<Wear, "wornOn">) {
  const date = parseWornOn(wornOn);
  const isThisYear = date.getFullYear() === new Date().getFullYear();

  return (
    <span className={styles.date} aria-hidden="true">
      <span className={styles.dateLabel}>{WEEKDAY.format(date)}</span>
      <span className={styles.dateDay}>{date.getDate()}</span>
      <span className={styles.dateLabel}>{MONTH.format(date)}</span>
      {!isThisYear && <span className={styles.dateYear}>{date.getFullYear()}</span>}
    </span>
  );
}

export function WearEntry({ wear, stamps }: WearEntryProps) {
  const names = stamps.map((stamp) => stamp.fragrance.name);
  const panelHref = usePanelHref();

  return (
    <div className={styles.entry}>
      <TicketLink
        stub={<StubDate wornOn={wear.wornOn} />}
        href={panelHref({ kind: "wear", wear: { kind: "saved", id: wear.id } })}
        label={`Edit wear of ${listNames(names)}, ${formatDay(wear.wornOn)}`}
      >
        <div className={styles.layout}>
          <div className={styles.stamps} aria-hidden="true">
            <StampPile stamps={stamps} />
          </div>
          <div className={styles.body}>
            <p className={styles.names}>{formatNames(names)}</p>
            <WearTags wear={wear} />
            {wear.note && <p className={styles.note}>“{wear.note}”</p>}
          </div>
        </div>
      </TicketLink>
    </div>
  );
}

export function WearEntrySkeleton() {
  const style = { "--wear-entry-stamp-ratio": STAMP_WIDTH / STAMP_HEIGHT } as CSSProperties;

  return (
    <TicketPlaceholder stub={<PlaceholderBar className={styles.skeletonDate} />}>
      <div className={styles.layout} style={style}>
        <div className={styles.stamps}>
          <PlaceholderBar className={styles.skeletonStamp} />
        </div>
        <div className={styles.body}>
          <PlaceholderBar className={styles.skeletonLine} />
          <PlaceholderBar className={styles.skeletonLineShort} />
        </div>
      </div>
    </TicketPlaceholder>
  );
}
