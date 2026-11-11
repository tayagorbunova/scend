import type { Stamp, WriteWearRequest } from "@scend/contracts";
import { useState } from "react";
import type { QUESTIONS } from "../../constants/questions";

type QuestionId = (typeof QUESTIONS)[number]["id"];

function toggle<T>(list: T[], item: T) {
  if (list.includes(item)) {
    return list.filter((value) => value !== item);
  }

  return [...list, item];
}

function isSameList(a: unknown[], b: unknown[]) {
  return a.length === b.length && a.every((value, index) => value === b[index]);
}

function isSameDraft(a: WriteWearRequest, b: WriteWearRequest) {
  return (
    a.wornOn === b.wornOn &&
    a.note === b.note &&
    isSameList(a.stampIds, b.stampIds) &&
    isSameList(a.occasions, b.occasions) &&
    isSameList(a.moods, b.moods) &&
    isSameList(a.weather, b.weather) &&
    isSameList(a.temperatures, b.temperatures) &&
    isSameList(a.timesOfDay, b.timesOfDay)
  );
}

export function useWearDraft(initialDraft: WriteWearRequest) {
  const [draft, setDraft] = useState(initialDraft);

  function toggleAnswer<K extends QuestionId>(questionId: K, answer: WriteWearRequest[K][number]) {
    setDraft((current) => ({
      ...current,
      [questionId]: toggle<WriteWearRequest[K][number]>(current[questionId], answer),
    }));
  }

  return {
    draft,
    isChanged: !isSameDraft(draft, initialDraft),
    setDate: (wornOn: WriteWearRequest["wornOn"]) =>
      setDraft((current) => ({ ...current, wornOn })),
    setNote: (note: WriteWearRequest["note"]) => setDraft((current) => ({ ...current, note })),
    toggleStamp: (stampId: Stamp["id"]) =>
      setDraft((current) => ({ ...current, stampIds: toggle(current.stampIds, stampId) })),
    toggleAnswer,
  };
}
