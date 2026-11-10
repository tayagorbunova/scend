import { useMemo, useState } from "react";
import type { Stamp } from "@scend/contracts";
import { daysAgo, type Wear } from "@/features/wear-log/mock-wears";
import { MOODS, OCCASIONS, TEMPERATURES, TIMES_OF_DAY, WEATHER } from "@/features/wear-log/options";

export const RECENT_COUNT = 12;

export const QUESTIONS = [
  { id: "timesOfDay", label: "Time of day", options: TIMES_OF_DAY },
  { id: "occasions", label: "Occasion", options: OCCASIONS },
  { id: "moods", label: "Mood", options: MOODS },
  { id: "weather", label: "Weather", options: WEATHER },
  { id: "temperatures", label: "Temperature", options: TEMPERATURES },
] as const;

export type QuestionId = (typeof QUESTIONS)[number]["id"];

// Matches the wear contract: every question takes several answers.
export type Draft = {
  date: string;
  stampIds: string[];
  answers: Record<QuestionId, string[]>;
  note: string;
};

function emptyAnswers(): Draft["answers"] {
  return { timesOfDay: [], occasions: [], moods: [], weather: [], temperatures: [] };
}

function single(value: string | null) {
  return value === null ? [] : [value];
}

export function draftFromWear(wear: Wear | undefined): Draft {
  if (!wear) {
    return { date: daysAgo(0), stampIds: [], answers: emptyAnswers(), note: "" };
  }

  return {
    date: wear.date,
    stampIds: wear.stampIds,
    answers: {
      timesOfDay: single(wear.timeOfDay),
      occasions: single(wear.occasion),
      moods: wear.moods,
      weather: wear.weather,
      temperatures: single(wear.temperature),
    },
    note: wear.note,
  };
}

export function useDraft(initial: Draft) {
  const [draft, setDraft] = useState(initial);

  return {
    draft,
    setDate: (date: string) => setDraft((current) => ({ ...current, date })),
    toggleStamp: (id: string) =>
      setDraft((current) => ({
        ...current,
        stampIds: current.stampIds.includes(id)
          ? current.stampIds.filter((stampId) => stampId !== id)
          : [...current.stampIds, id],
      })),
    toggleAnswer: (question: QuestionId, option: string) =>
      setDraft((current) => {
        const selected = current.answers[question];

        return {
          ...current,
          answers: {
            ...current.answers,
            [question]: selected.includes(option)
              ? selected.filter((value) => value !== option)
              : [...selected, option],
          },
        };
      }),
    setNote: (note: string) => setDraft((current) => ({ ...current, note })),
  };
}

export type DraftState = ReturnType<typeof useDraft>;

export function useRecentStampIds(wears: Wear[], collection: Stamp[]) {
  return useMemo(() => {
    const known = new Set(collection.map((stamp) => stamp.id));
    const recent: string[] = [];

    for (const wear of [...wears].sort((a, b) => (a.date < b.date ? 1 : -1))) {
      for (const id of wear.stampIds) {
        if (known.has(id) && !recent.includes(id)) {
          recent.push(id);
        }
      }
    }

    return recent.slice(0, RECENT_COUNT);
  }, [wears, collection]);
}
