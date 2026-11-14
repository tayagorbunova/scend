import { ChoiceButton } from "@/lab/wear-log-pickers/pickers";
import { QUESTIONS, type DraftState, type QuestionId } from "./draft";

type QuestionGroupProps = {
  id: QuestionId;
  state: DraftState;
};

export function QuestionGroup({ id, state }: QuestionGroupProps) {
  const question = QUESTIONS.find((candidate) => candidate.id === id)!;
  const selected = state.draft.answers[id];

  return (
    <fieldset className="wf-question">
      <legend className="wf-question__label">{question.label}</legend>
      <div className="wf-question__choices">
        {question.options.map((option) => (
          <ChoiceButton
            key={option}
            option={option}
            isSelected={selected.includes(option)}
            onPress={() => state.toggleAnswer(id, option)}
          />
        ))}
      </div>
    </fieldset>
  );
}
