import { getLocalTimeZone, today } from "@internationalized/date";
import {
  MOODS,
  OCCASIONS,
  TEMPERATURES,
  TIMES_OF_DAY,
  WEATHER,
  type Mood,
  type Occasion,
  type Temperature,
  type TimeOfDay,
  type Wear,
  type Weather,
} from "@scend/contracts";

export const STAMP = {
  coco: "8f50a1c4-684b-49ad-8aaa-066898fa3ff2",
  oud: "a2545a9d-7f9b-495d-8299-d0a333144bf1",
  bleu: "95014cd8-8de1-46b4-8e54-fb77b93e6d60",
  woodSage: "dba6a457-1a08-4b23-bb1e-64ec83aca11b",
  jadore: "28b4f356-f520-4ab1-82b4-839336fc2440",
  n5: "febb1b2e-eab2-44de-be3c-c2e707200c13",
  lime: "6deedc2d-2c41-44a0-bd8c-8fa18fe7e546",
  baccarat: "d0b366bb-1a35-48d6-a5d0-d2ff7fa7f5e4",
} as const;

type Seed = [
  days: number,
  stampIds: string[],
  occasion: Occasion | null,
  moods: Mood[],
  weather: Weather[],
  temperature: Temperature | null,
  timeOfDay: TimeOfDay | null,
  note?: string,
];

const HOURS: Record<TimeOfDay, number> = { morning: 8, afternoon: 14, evening: 19, night: 22 };

const SEEDS: Seed[] = [
  [0, [STAMP.coco], "work", ["energetic"], ["sunny"], "cool", "morning"],
  [1, [STAMP.baccarat, STAMP.oud], "date", ["romantic", "confident"], ["cloudy"], "mild", "evening", "Layered for dinner at Rua da Rosa. Got asked what I was wearing twice."],
  [1, [STAMP.bleu], "work", ["tired"], ["rainy", "windy"], "cold", "morning", "Needed something fresh for the 9am."],
  [2, [STAMP.woodSage], "at-home", ["calm"], ["rainy"], "cool", "afternoon"],
  [3, [STAMP.jadore], "casual", ["happy"], ["sunny"], "warm", "afternoon"],
  [4, [STAMP.n5], "special-occasion", ["confident"], ["cloudy"], "cool", "evening", "Mum's birthday."],
  [4, [STAMP.lime], "sport", ["energetic"], ["sunny", "windy"], "mild", "morning"],
  [5, [STAMP.coco, STAMP.lime, STAMP.baccarat, STAMP.n5, STAMP.oud], "night-out", ["energetic"], ["humid"], "warm", "night", "Testing a five-way layer. Too much!"],
  [6, [STAMP.coco], "work", ["pensive"], ["foggy"], "cold", "morning"],
  [7, [STAMP.oud, STAMP.n5], "night-out", ["confident"], ["cloudy", "humid"], "warm", "night"],
  [7, [STAMP.jadore], "casual", ["happy"], ["sunny"], "warm", "afternoon"],
  [7, [STAMP.lime], "sport", ["energetic"], ["sunny"], "mild", "morning"],
  [8, [STAMP.woodSage], "travel", ["calm"], ["sunny"], "warm", "morning", "Airport. It lasted the whole flight."],
  [9, [STAMP.bleu], null, [], [], null, null],
  [10, [STAMP.jadore, STAMP.coco], "casual", ["happy", "romantic"], ["sunny"], "hot", "afternoon"],
  [12, [STAMP.lime], "at-home", ["tired"], ["rainy"], "mild", null],
  [13, [STAMP.baccarat], "work", ["confident"], ["snowy"], "freezing", "morning"],
];

const ALL_STAMPS = Object.values(STAMP);

function pick<T>(list: readonly T[], seed: number) {
  return list[seed % list.length]!;
}

function olderSeeds(): Seed[] {
  const seeds: Seed[] = [];

  for (let days = 15; days <= 120; days += 1 + (days % 3)) {
    const layered = days % 7 === 0;
    const stampIds = layered
      ? [pick(ALL_STAMPS, days), pick(ALL_STAMPS, days + 3)]
      : [pick(ALL_STAMPS, days * 5)];

    seeds.push([
      days,
      stampIds,
      days % 5 === 0 ? null : pick(OCCASIONS, days),
      days % 4 === 0 ? [] : [pick(MOODS, days * 3)],
      days % 6 === 0 ? [] : [pick(WEATHER, days * 7)],
      pick(TEMPERATURES, days * 2),
      days % 9 === 0 ? null : pick(TIMES_OF_DAY, days),
      days % 11 === 0 ? "Smelled it on my coat the next morning." : undefined,
    ]);
  }

  return seeds;
}

const OLD_ID_PREFIX = "wear-";

// Starting wears keep the same ids in every browser.
function startingWearId(index: number) {
  return `00000000-0000-4000-8000-${String(index).padStart(12, "0")}`;
}

// Browsers seeded before wear ids were UUIDs stored "wear-<index>", which the app's panel links reject.
export function upgradeStartingWearId(id: Wear["id"]) {
  return id.startsWith(OLD_ID_PREFIX) ? startingWearId(Number(id.slice(OLD_ID_PREFIX.length))) : id;
}

function list<T>(value: T | null) {
  return value === null ? [] : [value];
}

function toWear([days, stampIds, occasion, moods, weather, temperature, timeOfDay, note]: Seed, index: number): Wear {
  const wornOn = today(getLocalTimeZone()).subtract({ days }).toString();
  const createdAt = new Date(
    new Date(`${wornOn}T00:00:00`).getTime() + (timeOfDay ? HOURS[timeOfDay] : 12) * 3_600_000 + index,
  ).toISOString();

  return {
    id: startingWearId(index),
    wornOn,
    stampIds,
    occasions: list(occasion),
    moods,
    weather,
    temperatures: list(temperature),
    timesOfDay: list(timeOfDay),
    note: note ?? "",
    createdAt,
    updatedAt: createdAt,
  };
}

// Dated from today, so the starting History always looks recent.
export function buildStartingWears(): Wear[] {
  return [...SEEDS, ...olderSeeds()].map(toWear);
}
