import type { Wear } from "@scend/contracts";
import type { Ref } from "react";
import { VisuallyHidden } from "@/ui/visually-hidden";
import { parseWornOn } from "../../helpers/parse-worn-on";
import styles from "./date-stub.module.css";

const WEEKDAY = new Intl.DateTimeFormat("en-GB", { weekday: "short" });

const MONTH = new Intl.DateTimeFormat("en-GB", { month: "short" });

type DateStubProps = {
  ref: Ref<HTMLButtonElement>;
  wornOn: Wear["wornOn"];
  isExpanded: boolean;
  onPress: () => void;
};

function shiftDay(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days).getDate();
}

export function DateStub({ ref, wornOn, isExpanded, onPress }: DateStubProps) {
  const date = parseWornOn(wornOn);
  const isThisYear = date.getFullYear() === new Date().getFullYear();

  return (
    <button
      ref={ref}
      type="button"
      className={styles.stub}
      aria-expanded={isExpanded}
      onClick={onPress}
    >
      <VisuallyHidden>Date: </VisuallyHidden>
      <span className={styles.date}>
        <span className={styles.label}>{WEEKDAY.format(date)}</span>
        <VisuallyHidden> </VisuallyHidden>
        <span className={styles.roll}>
          <span className={styles.before} aria-hidden="true">
            {shiftDay(date, -1)}
          </span>
          <span className={styles.day}>{date.getDate()}</span>
          <span className={styles.after} aria-hidden="true">
            {shiftDay(date, 1)}
          </span>
        </span>
        <VisuallyHidden> </VisuallyHidden>
        <span className={styles.label}>{MONTH.format(date)}</span>
        {!isThisYear && (
          <>
            <VisuallyHidden> </VisuallyHidden>
            <span className={styles.year}>{date.getFullYear()}</span>
          </>
        )}
      </span>
      <VisuallyHidden>. Change</VisuallyHidden>
    </button>
  );
}
