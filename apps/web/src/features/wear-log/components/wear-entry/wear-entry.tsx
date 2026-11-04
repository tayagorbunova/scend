import type { Stamp, Wear } from "@scend/contracts";
import Link from "next/link";
import type { CSSProperties, Ref } from "react";
import { HISTORY_ROUTE } from "@/lib/routes";
import { formatDay } from "../../helpers/format-day";
import { DateMark } from "../date-mark/date-mark";
import { StampPile } from "../stamp-pile/stamp-pile";
import { WearTags } from "../wear-tags/wear-tags";
import styles from "./wear-entry.module.css";

type WearEntryProps = {
  ref?: Ref<HTMLLIElement>;
  wear: Wear;
  stamps: Stamp[];
};

export function WearEntry({ ref, wear, stamps }: WearEntryProps) {
  const names = stamps.map((stamp) => stamp.fragrance.name);
  const style = { "--wear-entry-transition-name": `wear-log-wear-${wear.id}` } as CSSProperties;

  return (
    <li ref={ref} className={styles.entry} style={style}>
      <div className={styles.stamps}>
        <StampPile stamps={stamps} />
      </div>
      <div className={styles.body}>
        <p className={styles.names}>{names.join(" + ")}</p>
        <WearTags wear={wear} />
        {wear.note && <p className={styles.note}>“{wear.note}”</p>}
      </div>
      <div className={styles.dateMark}>
        <DateMark wear={wear} />
      </div>
      <Link
        href={`${HISTORY_ROUTE}/${wear.id}`}
        className={styles.link}
        aria-label={`Edit wear of ${names.join(" and ")}, ${formatDay(wear.wornOn)}`}
      />
    </li>
  );
}
