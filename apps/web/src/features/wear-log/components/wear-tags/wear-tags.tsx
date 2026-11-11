import type { Wear } from "@scend/contracts";
import { ANSWER_EMOJI } from "../../constants/answer-emoji";
import { formatAnswer } from "../../helpers/format-answer";
import styles from "./wear-tags.module.css";

type WearTagsProps = {
  wear: Pick<Wear, "timesOfDay" | "occasions" | "moods" | "weather" | "temperatures">;
};

export function WearTags({ wear }: WearTagsProps) {
  const answers = [
    ...wear.timesOfDay,
    ...wear.occasions,
    ...wear.moods,
    ...wear.weather,
    ...wear.temperatures,
  ];

  if (answers.length === 0) {
    return null;
  }

  return (
    <ul className={styles.tags}>
      {answers.map((answer) => (
        <li key={answer} className={styles.tag}>
          <span aria-hidden="true">{ANSWER_EMOJI[answer]}</span>
          {formatAnswer(answer)}
        </li>
      ))}
    </ul>
  );
}
