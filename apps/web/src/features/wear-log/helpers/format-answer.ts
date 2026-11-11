import type { ANSWER_EMOJI } from "../constants/answer-emoji";

export function formatAnswer(answer: keyof typeof ANSWER_EMOJI) {
  const words = answer.replaceAll("-", " ");

  return words.charAt(0).toUpperCase() + words.slice(1);
}
