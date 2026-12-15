import { MOODS, OCCASIONS, TIMES_OF_DAY, WEATHER } from "@scend/contracts";

export const QUESTIONS = [
  { id: "timesOfDay", label: "Time of day", options: TIMES_OF_DAY },
  { id: "occasions", label: "Occasion", options: OCCASIONS },
  { id: "moods", label: "Mood", options: MOODS },
  { id: "weather", label: "Weather", options: WEATHER },
] as const;
