import type { Stamp, Wear } from "@scend/contracts";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { createStoryStamp, STORY_STAMPS } from "@/lib/story-stamps";
import { groupByPeriod } from "../../helpers/group-by-period";
import { createStoryWear } from "../../helpers/story-wears";
import { FragranceLogView } from "./fragrance-log-view";

const [COCO, BLEU, JADORE, WOOD, BACCARAT, SANTAL] = STORY_STAMPS;

const LONG_NAME = createStoryStamp(
  10,
  "Eau de Parfum Extraordinaire pour les Matins Brumeux de Novembre Édition Limitée",
  "Maison",
  "#c8344a",
);

const OTHER_SCRIPT = createStoryStamp(11, "桜の香り", "東京", "#e39a1c");

const EMOJI_NAME = createStoryStamp(12, "🌸 Fleur 🌙", "Ô", "#3a5ba8");

const STAMPS_BY_ID = new Map<Stamp["id"], Stamp>(
  [...STORY_STAMPS, LONG_NAME, OTHER_SCRIPT, EMOJI_NAME].map((stamp) => [stamp.id, stamp]),
);

// A fixed Thursday, so every kind of heading shows whatever the date is.
const STORY_NOW = new Date(2026, 10, 12, 12);

function periods(wears: Wear[]) {
  return groupByPeriod([{ items: wears, nextCursor: null }], STORY_NOW);
}

const WEARS = [
  createStoryWear(0, "2026-11-11", [COCO], { timesOfDay: ["morning"], occasions: ["work"] }),
  createStoryWear(1, "2026-11-10", [COCO, BLEU, WOOD, BACCARAT], {
    timesOfDay: ["night"],
    occasions: ["night-out"],
    note: "Testing a five-way layer. Too much!",
  }),
  createStoryWear(2, "2026-11-05", [JADORE, COCO], { moods: ["happy"], weather: ["sunny"] }),
  createStoryWear(3, "2026-10-30", [COCO], { occasions: ["at-home"], temperatures: ["cool"] }),
  createStoryWear(4, "2026-10-22", [COCO, SANTAL]),
  createStoryWear(5, "2025-12-31", [COCO], { note: "From last winter." }),
];

const STRESS_WEARS = [
  createStoryWear(10, "2026-11-11", [COCO, LONG_NAME, EMOJI_NAME, OTHER_SCRIPT, BLEU, BACCARAT], {
    timesOfDay: ["morning", "afternoon", "evening", "night"],
    occasions: [
      "at-home",
      "casual",
      "work",
      "date",
      "night-out",
      "special-occasion",
      "travel",
      "sport",
    ],
    moods: ["happy", "calm", "pensive", "sad", "energetic", "tired", "confident", "romantic"],
    weather: ["sunny", "cloudy", "rainy", "snowy", "windy", "foggy", "humid"],
    temperatures: ["freezing", "cold", "cool", "mild", "warm", "hot"],
    note: "Sprayed twice on the wrist and once on the scarf before the long walk across the city in the rain, and it still came through at the dinner table hours later.",
  }),
  createStoryWear(11, "2026-11-09", [COCO]),
  createStoryWear(12, "2026-11-08", [COCO], {
    note: "Donaudampfschifffahrtsgesellschaftskapitänsmütze",
  }),
  createStoryWear(13, "2026-11-06", [COCO, OTHER_SCRIPT], { note: "香りが一日中続いた。🌧️" }),
  createStoryWear(14, "2020-04-20", [COCO], { note: "ok" }),
];

const LOADED = {
  fragranceId: COCO.id,
  status: "success",
  periods: periods(WEARS),
  stampsById: STAMPS_BY_ID,
  isWornToday: false,
  more: "idle",
  onLoadMore: fn(),
  onRetryMore: fn(),
} as const;

const meta = {
  parameters: { controls: { disable: true } },
  decorators: [
    (Story) => (
      <div
        style={{ maxWidth: "40rem", background: "var(--color-surface)", paddingBlock: "1.5rem" }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const Many: Story = { render: () => <FragranceLogView {...LOADED} /> };

export const NoWears: Story = {
  render: () => <FragranceLogView {...LOADED} periods={[]} more="done" />,
};

export const OneWear: Story = {
  render: () => <FragranceLogView {...LOADED} periods={periods(WEARS.slice(0, 1))} more="done" />,
};

export const Layered: Story = {
  render: () => <FragranceLogView {...LOADED} periods={periods(WEARS.slice(1, 2))} more="done" />,
};

export const NothingFilledIn: Story = {
  render: () => (
    <FragranceLogView
      {...LOADED}
      periods={periods([createStoryWear(20, "2026-11-11", [COCO])])}
      more="done"
    />
  ),
};

export const WornToday: Story = {
  render: () => <FragranceLogView {...LOADED} isWornToday more="done" />,
};

export const Loading: Story = {
  render: () => <FragranceLogView fragranceId={COCO.id} status="pending" />,
};

export const LoadFailed: Story = {
  render: () => <FragranceLogView fragranceId={COCO.id} status="error" onRetry={fn()} />,
};

export const LoadingMore: Story = { render: () => <FragranceLogView {...LOADED} more="loading" /> };

export const MoreFailed: Story = { render: () => <FragranceLogView {...LOADED} more="failed" /> };

export const Stress: Story = {
  render: () => (
    <div style={{ width: "min(100%, 20rem)" }}>
      <FragranceLogView {...LOADED} periods={periods(STRESS_WEARS)} more="done" />
    </div>
  ),
};
