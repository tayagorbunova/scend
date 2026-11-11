import { STAMP_HEIGHT, STAMP_WIDTH, type Stamp, type Wear } from "@scend/contracts";
import Link from "next/link";
import type { CSSProperties, Ref } from "react";
import { HISTORY_ROUTE } from "@/lib/routes";
import { formatDay } from "../../helpers/format-day";
import { formatNames, listNames } from "../../helpers/format-names";
import { parseWornOn } from "../../helpers/parse-worn-on";
import { StampPile } from "../stamp-pile/stamp-pile";
import { Ticket } from "../ticket/ticket";
import { WearTags } from "../wear-tags/wear-tags";
import styles from "./wear-entry.module.css";

const WEEKDAY = new Intl.DateTimeFormat("en-GB", { weekday: "short" });

const MONTH = new Intl.DateTimeFormat("en-GB", { month: "short" });

type WearEntryProps = {
  ref?: Ref<HTMLLIElement>;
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

export function WearEntry({ ref, wear, stamps }: WearEntryProps) {
  const names = stamps.map((stamp) => stamp.fragrance.name);
  const style = { "--wear-entry-transition-name": `wear-log-wear-${wear.id}` } as CSSProperties;

  return (
    <li ref={ref} className={styles.entry} style={style}>
      <Ticket stub={<StubDate wornOn={wear.wornOn} />}>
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
      </Ticket>
      <Link
        href={`${HISTORY_ROUTE}/${wear.id}`}
        className={styles.link}
        aria-label={`Edit wear of ${listNames(names)}, ${formatDay(wear.wornOn)}`}
      />
    </li>
  );
}

export function WearEntrySkeleton() {
  const style = { "--wear-entry-stamp-ratio": STAMP_WIDTH / STAMP_HEIGHT } as CSSProperties;

  return (
    <li className={styles.skeleton} style={style} aria-hidden="true">
      <Ticket stub={<span className={styles.skeletonDate} />}>
        <div className={styles.layout}>
          <div className={styles.stamps}>
            <span className={styles.skeletonStamp} />
          </div>
          <div className={styles.body}>
            <span className={styles.skeletonLine} />
            <span className={styles.skeletonLineShort} />
          </div>
        </div>
      </Ticket>
    </li>
  );
}
