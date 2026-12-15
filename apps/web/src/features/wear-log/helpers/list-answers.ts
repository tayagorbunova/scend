import type { Wear } from "@scend/contracts";

export type WearAnswers = Pick<Wear, "timesOfDay" | "occasions" | "moods" | "weather">;

export function listAnswers(wear: WearAnswers) {
  return [...wear.timesOfDay, ...wear.occasions, ...wear.moods, ...wear.weather];
}
