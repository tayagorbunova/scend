import type { Wear } from "@scend/contracts";
import { parseWornOn } from "../../helpers/parse-worn-on";
import styles from "./strip-date.module.css";

const MONTH = new Intl.DateTimeFormat("en-GB", { month: "short" });

type StripDateProps = Pick<Wear, "wornOn">;

export function StripDate({ wornOn }: StripDateProps) {
  const date = parseWornOn(wornOn);
  const isThisYear = date.getFullYear() === new Date().getFullYear();

  return (
    <span className={styles.date} aria-hidden="true">
      <span className={styles.day}>{date.getDate()}</span>
      <span className={styles.label}>{MONTH.format(date)}</span>
      {!isThisYear && <span className={styles.year}>{date.getFullYear()}</span>}
    </span>
  );
}
