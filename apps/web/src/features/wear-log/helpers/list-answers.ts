import type { Wear } from "@scend/contracts";

export type WearAnswers = Pick<
  Wear,
  "timesOfDay" | "occasions" | "moods" | "weather" | "temperatures"
>;

export function listAnswers(wear: WearAnswers) {
  return [
    ...wear.timesOfDay,
    ...wear.occasions,
    ...wear.moods,
    ...wear.weather,
    ...wear.temperatures,
  ];
}
