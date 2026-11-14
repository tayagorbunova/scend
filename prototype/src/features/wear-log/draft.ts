import { useMemo, useState } from "react";
import type { Stamp } from "@scend/contracts";
import { MOODS, OCCASIONS, TEMPERATURES, TIMES_OF_DAY, WEATHER } from "./options";
import { daysAgo, type Wear, type WriteWearRequest } from "./wear";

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

export function emptyDraft(): Draft {
  return {
    date: daysAgo(0),
    stampIds: [],
    answers: { timesOfDay: [], occasions: [], moods: [], weather: [], temperatures: [] },
    note: "",
  };
}

export function draftFromWear(wear: Wear): Draft {
  return {
    date: wear.wornOn,
    stampIds: wear.stampIds,
    answers: {
      timesOfDay: wear.timesOfDay,
      occasions: wear.occasions,
      moods: wear.moods,
      weather: wear.weather,
      temperatures: wear.temperatures,
    },
    note: wear.note,
  };
}

// The draft types its answers as plain strings, but they only ever hold the questions' own options.
export function toWriteRequest(draft: Draft): WriteWearRequest {
  return { wornOn: draft.date, stampIds: draft.stampIds, ...draft.answers, note: draft.note.trim() } as WriteWearRequest;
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

    for (const wear of [...wears].sort((a, b) => (a.wornOn < b.wornOn ? 1 : -1))) {
      for (const id of wear.stampIds) {
        if (known.has(id) && !recent.includes(id)) {
          recent.push(id);
        }
      }
    }

    return recent.slice(0, RECENT_COUNT);
  }, [wears, collection]);
}
