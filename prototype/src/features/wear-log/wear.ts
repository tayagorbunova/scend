import type { Mood, Occasion, Temperature, TimeOfDay, Weather } from "./options";

// The contract's wear shape: every question takes several answers.
export type Wear = {
  id: string;
  wornOn: string;
  stampIds: string[];
  occasions: Occasion[];
  moods: Mood[];
  weather: Weather[];
  temperatures: Temperature[];
  timesOfDay: TimeOfDay[];
  note: string;
  createdAt: string;
  updatedAt: string;
};

export type WriteWearRequest = Omit<Wear, "id" | "createdAt" | "updatedAt">;

export type WearPage = { items: Wear[]; nextCursor: string | null };

export function toDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function daysAgo(days: number) {
  const date = new Date();

  date.setDate(date.getDate() - days);

  return toDateKey(date);
}
