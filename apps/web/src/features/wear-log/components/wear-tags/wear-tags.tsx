import { ANSWER_EMOJI } from "../../constants/answer-emoji";
import { formatAnswer } from "../../helpers/format-answer";
import { listAnswers, type WearAnswers } from "../../helpers/list-answers";
import styles from "./wear-tags.module.css";

type WearTagsProps = {
  wear: WearAnswers;
};

export function WearTags({ wear }: WearTagsProps) {
  const answers = listAnswers(wear);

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
