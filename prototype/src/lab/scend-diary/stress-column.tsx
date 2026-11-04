import { MOCK_ENTRIES, PHOTOS, type DiaryEntry } from "./mock-entries";
import { SCENARIOS, type Scenario } from "./scenarios";
import { Diary, type DiaryAttributes } from "./scend-diary";

const BROKEN_PHOTO_URL = "data:image/webp;base64,AAAA";
const LONG_NAME = "Eau de Parfum Extraordinaire Intense Pour Femme, Édition Limitée Printemps 2026";

const LONG_TEXT = [
  "First wear after the summer, and it feels completely different in the cold. The citrus opening is gone in ten minutes and then it's just warm patchouli and something powdery that I can't name, maybe the musk.",
  "Wore it to the theatre, then to a late dinner. By midnight it had become a skin scent but my coat still smelled of it the next morning, which is the best part honestly.",
  "Bought from https://www.example-fragrance-shop.com/collections/chanel/coco-mademoiselle-eau-de-parfum-intense-100ml?variant=4412f94e9c5f496f8e0e2a8a1420d5dc",
  "Donaudampfschifffahrtsgesellschaftskapitänsmütze, no spaces at all, just to see what happens.",
].join("\n\n");

function entry(id: string, addedAt: string, text: string, photos: DiaryEntry["photos"] = []): DiaryEntry {
  return { id, addedAt, text, photos };
}

function manyEntries() {
  const start = new Date(2026, 9, 30);

  return Array.from({ length: 30 }, (_, index) => {
    const day = new Date(start);

    day.setDate(start.getDate() - index * 23);

    const addedAt = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;

    return entry(`many-${index}`, addedAt, `Entry ${index + 1}. Wore it again.`);
  });
}

function twelvePhotos() {
  return Object.values(PHOTOS).map((photo, index) => ({ ...photo, id: `twelve-${index}` }));
}

type StressCase = {
  label: string;
  scenario: Scenario;
  fragranceName?: string;
  isNarrow?: boolean;
};

const BASE = SCENARIOS.default!;

const CASES: StressCase[] = [
  { label: "Very long text, a long link and a long word", scenario: { ...BASE, entries: [entry("long", "2026-10-30", LONG_TEXT)] } },
  {
    label: "Very short text, and a photo with no text",
    scenario: { ...BASE, entries: [entry("short", "2026-10-30", "ok"), entry("photo-only", "2026-10-29", "", [PHOTOS.tiles])] },
  },
  {
    label: "Other scripts and emoji",
    scenario: {
      ...BASE,
      entries: [
        entry("cyrillic", "2026-10-30", "Ночь в Париже: сначала апельсин, потом пачули. Держится весь день."),
        entry("japanese", "2026-10-29", "東京で初めてつけた。雨の日にちょうどいい香り。"),
        entry("arabic", "2026-10-28", "عطر جميل جداً، يدوم طويلاً على الوشاح."),
        entry("emoji", "2026-10-27", "🌸🍊✨💖🌧️🧣"),
      ],
    },
  },
  {
    label: "Extreme photo shapes",
    scenario: {
      ...BASE,
      entries: [
        entry("shapes-four", "2026-10-30", "Two tall, two wide.", [PHOTOS.tall, PHOTOS.panorama, PHOTOS.tall, PHOTOS.panorama]),
        entry("shapes-wide", "2026-10-29", "", [PHOTOS.panorama]),
        entry("shapes-tall", "2026-10-28", "", [PHOTOS.tall]),
      ],
    },
  },
  {
    label: "Missing data: a photo that didn't load",
    scenario: {
      ...BASE,
      entries: [entry("broken", "2026-10-30", "One of these is gone.", [PHOTOS.seaside, { id: "broken", url: BROKEN_PHOTO_URL, ratio: 4 / 3 }])],
    },
  },
  { label: "Many entries over three years", scenario: { ...BASE, entries: manyEntries() } },
  {
    label: "12 photos in one entry",
    scenario: { ...BASE, entries: [entry("twelve", "2026-10-30", "Everything from the trip.", twelvePhotos())] },
  },
  {
    label: "Long name, long draft and 8 photos in a 320px frame",
    isNarrow: true,
    fragranceName: LONG_NAME,
    scenario: {
      ...SCENARIOS["many-photos"]!,
      draft: { ...SCENARIOS["many-photos"]!.draft, text: LONG_TEXT },
      entries: [entry("narrow-long", "2025-12-31", LONG_TEXT, [PHOTOS.tall, PHOTOS.panorama]), ...MOCK_ENTRIES],
    },
  },
];

type StressColumnProps = {
  attributes: DiaryAttributes;
  fragranceName: string;
};

export function StressColumn({ attributes, fragranceName }: StressColumnProps) {
  return (
    <div className="diary-stress">
      {CASES.map((stressCase, index) => (
        <div key={stressCase.label} className="diary-stress__case">
          <p className="diary-stress__label">{stressCase.label}</p>
          <div className={stressCase.isNarrow ? "diary-stress__frame diary-stress__frame--narrow" : "diary-stress__frame"}>
            <Diary
              attributes={attributes}
              scenario={stressCase.scenario}
              fragranceName={stressCase.fragranceName ?? fragranceName}
              headingId={`scend-diary-stress-${index}`}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
