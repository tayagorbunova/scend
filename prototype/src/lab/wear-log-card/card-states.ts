import { STAMP } from "@/fake-api/starting-wears";
import type { SavedStamp } from "@/features/wear-log/shared";
import { daysAgo, type Wear } from "@/features/wear-log/wear";

type MockLog = {
  wears: Wear[];
  load: "ready" | "loading" | "failed";
  hasMore: boolean;
  more: "idle" | "loading" | "failed";
};

type CardState = {
  tab: "address" | "log";
  log: MockLog | null;
  stamps: SavedStamp[];
};

let nextId = 0;

function wear(days: number, changes: Partial<Wear> = {}): Wear {
  nextId += 1;

  return {
    id: `state-wear-${nextId}`,
    wornOn: daysAgo(days),
    stampIds: [STAMP.coco],
    occasions: ["work"],
    moods: ["calm"],
    weather: ["sunny"],
    temperatures: ["mild"],
    timesOfDay: ["morning"],
    note: "",
    createdAt: `${daysAgo(days)}T08:00:00.000Z`,
    updatedAt: `${daysAgo(days)}T08:00:00.000Z`,
    ...changes,
  };
}

function ready(wears: Wear[], changes: Partial<MockLog> = {}): MockLog {
  return { wears, load: "ready", hasMore: false, more: "idle", ...changes };
}

// Only the name is read from these: the card's tickets show other layers by name, never their pictures.
function namedStamp(id: string, name: string) {
  return { id, fragrance: { name } } as SavedStamp;
}

const LONG_NAME = namedStamp(
  "state-long",
  "Eau de Parfum Extraordinaire pour les Matins Brumeux de Novembre Édition Limitée",
);
const EMOJI_NAME = namedStamp("state-emoji", "🌸 Fleur 🌙");
const JAPANESE_NAME = namedStamp("state-japanese", "桜の香り");
const SHORT_NAME = namedStamp("state-short", "O");

const MANY = Array.from({ length: 14 }, (_, index) =>
  wear(index * 9 + 1, {
    stampIds: index % 4 === 0 ? [STAMP.coco, STAMP.n5] : [STAMP.coco],
    moods: index % 2 === 0 ? ["happy"] : ["pensive"],
    note: index % 3 === 0 ? "Lasted all day on a scarf." : "",
  }),
);

const STRESS = [
  wear(1, {
    stampIds: [STAMP.coco, LONG_NAME.id, EMOJI_NAME.id, JAPANESE_NAME.id, SHORT_NAME.id, STAMP.baccarat],
    occasions: ["at home", "casual", "work", "date", "night out", "special occasion", "travel", "sport"],
    moods: ["happy", "calm", "pensive", "sad", "energetic", "tired", "confident", "romantic"],
    weather: ["sunny", "cloudy", "rainy", "snowy", "windy", "foggy", "humid"],
    temperatures: ["freezing", "cold", "cool", "mild", "warm", "hot"],
    timesOfDay: ["morning", "afternoon", "evening", "night"],
    note: "Sprayed twice on the wrist and once on the scarf before the long walk across the city in the rain, and it still came through at the dinner table hours later, which never happens with this one. ".repeat(3),
  }),
  wear(3, { stampIds: [STAMP.coco], occasions: [], moods: [], weather: [], temperatures: [], timesOfDay: [], note: "" }),
  wear(5, { note: "Pneumonoultramicroscopicsilicovolcanoconiosisandothersuperlongunbrokenwords" }),
  wear(6, { stampIds: [STAMP.coco, JAPANESE_NAME.id], note: "香りが一日中続いた。" }),
  wear(2400, { note: "From years ago." }),
];

const CARD_STATES: Record<string, CardState> = {
  diary: { tab: "address", log: null, stamps: [] },
  log: { tab: "log", log: null, stamps: [] },
  empty: { tab: "log", log: ready([]), stamps: [] },
  one: { tab: "log", log: ready([wear(2)]), stamps: [] },
  layered: {
    tab: "log",
    log: ready([wear(1, { stampIds: [STAMP.coco, STAMP.lime, STAMP.n5], note: "Layered for dinner." })]),
    stamps: [],
  },
  bare: {
    tab: "log",
    log: ready([wear(1, { occasions: [], moods: [], weather: [], temperatures: [], timesOfDay: [] })]),
    stamps: [],
  },
  loading: { tab: "log", log: ready([], { load: "loading" }), stamps: [] },
  failed: { tab: "log", log: ready([], { load: "failed" }), stamps: [] },
  many: { tab: "log", log: ready(MANY, { hasMore: true }), stamps: [] },
  "more-loading": { tab: "log", log: ready(MANY, { hasMore: true, more: "loading" }), stamps: [] },
  "more-failed": { tab: "log", log: ready(MANY, { hasMore: true, more: "failed" }), stamps: [] },
  stress: { tab: "log", log: ready(STRESS), stamps: [LONG_NAME, EMOJI_NAME, JAPANESE_NAME, SHORT_NAME] },
};

export function getCardState(id: string): CardState {
  return CARD_STATES[id] ?? CARD_STATES.diary!;
}
