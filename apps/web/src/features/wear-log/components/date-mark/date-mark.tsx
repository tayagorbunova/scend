import type { Wear } from "@scend/contracts";
import type { CSSProperties } from "react";
import { parseWornOn } from "../../helpers/parse-worn-on";
import { pickDateMark } from "../../helpers/pick-date-mark";
import { Postmark } from "../postmark/postmark";
import styles from "./date-mark.module.css";

const WEEKDAY = new Intl.DateTimeFormat("en-GB", { weekday: "long" });

const DAY_AND_MONTH = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });

type DateMarkProps = {
  wear: Pick<Wear, "id" | "wornOn">;
};

export function DateMark({ wear }: DateMarkProps) {
  const mark = pickDateMark(wear.id);
  const date = parseWornOn(wear.wornOn);
  const style = { "--date-mark-tilt": `${mark.tilt}deg` } as CSSProperties;

  return (
    <span className={styles.dateMark} data-shape={mark.shape} data-ink={mark.ink} style={style}>
      <Postmark
        shape={mark.shape}
        weekday={WEEKDAY.format(date).toUpperCase()}
        day={DAY_AND_MONTH.format(date).toUpperCase()}
        year={String(date.getFullYear())}
      />
    </span>
  );
}
