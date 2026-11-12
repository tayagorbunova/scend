import type { Stamp, Wear } from "@scend/contracts";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { groupByPeriod } from "../../helpers/group-by-period";
import { createStoryStamp, STORY_STAMPS } from "@/lib/story-stamps";
import { createStoryWear } from "../../helpers/story-wears";
import { WearHistoryView } from "./wear-history-view";

const [COCO, BLEU, JADORE, WOOD, BACCARAT, SANTAL] = STORY_STAMPS;

const LONG_NAME = createStoryStamp(
  10,
  "Mademoiselle Intense Extraordinaire Absolue Édition Limitée No. 22",
  "Chanel",
  "#c8344a",
);

const OTHER_SCRIPT = createStoryStamp(11, "ジャドール ロール・オン", "ディオール", "#e39a1c");

const STAMPS_BY_ID = new Map<Stamp["id"], Stamp>(
  [...STORY_STAMPS, LONG_NAME, OTHER_SCRIPT].map((stamp) => [stamp.id, stamp]),
);

// A fixed Thursday, so every kind of heading shows whatever the date is.
const STORY_NOW = new Date(2026, 10, 12, 12);

function periods(wears: Wear[]) {
  return groupByPeriod([{ items: wears, nextCursor: null }], STORY_NOW);
}

const WEARS = [
  createStoryWear(6, "2026-11-14", [BACCARAT], { occasions: ["special-occasion"] }),
  createStoryWear(0, "2026-11-12", [COCO], { timesOfDay: ["evening"], occasions: ["date"] }),
  createStoryWear(1, "2026-11-12", [BLEU, WOOD], {
    timesOfDay: ["morning"],
    occasions: ["work"],
    moods: ["confident"],
  }),
  createStoryWear(2, "2026-11-10", [JADORE], {
    weather: ["rainy"],
    temperatures: ["cool"],
    note: "Smelled even better in the rain.",
  }),
  createStoryWear(3, "2026-11-06", [BACCARAT, SANTAL, COCO], { occasions: ["night-out"] }),
  createStoryWear(4, "2026-10-20", [SANTAL]),
  createStoryWear(5, "2025-12-31", [WOOD]),
];

const STRESS_WEARS = [
  createStoryWear(15, "2031-06-01", [SANTAL]),
  createStoryWear(10, "2026-11-12", [...STORY_STAMPS, LONG_NAME, OTHER_SCRIPT], {
    timesOfDay: ["morning", "afternoon", "evening", "night"],
    occasions: ["travel", "special-occasion", "night-out"],
    moods: ["happy", "energetic", "confident", "romantic"],
    weather: ["sunny", "windy", "humid"],
    temperatures: ["warm"],
    note: "First wear after the summer, and it feels completely different in the cold: Donaudampfschifffahrtsgesellschaftskapitänsmütze.",
  }),
  createStoryWear(11, "2026-11-10", [LONG_NAME], { note: "ok" }),
  createStoryWear(12, "2026-11-06", [OTHER_SCRIPT], { note: "雨の日にちょうどいい香り。🌧️" }),
  createStoryWear(13, "2026-09-30", [JADORE]),
  createStoryWear(14, "2025-12-31", [BLEU, LONG_NAME]),
];

const LOADED = {
  status: "success",
  periods: periods(WEARS),
  stampsById: STAMPS_BY_ID,
  more: "idle",
  onLoadMore: fn(),
  onRetryMore: fn(),
} as const;

const meta = {
  parameters: { controls: { disable: true } },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "40rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const Many: Story = { render: () => <WearHistoryView {...LOADED} /> };

export const Loading: Story = { render: () => <WearHistoryView status="pending" /> };

export const LoadFailed: Story = {
  render: () => <WearHistoryView status="error" onRetry={fn()} />,
};

export const Empty: Story = {
  render: () => <WearHistoryView {...LOADED} periods={[]} more="done" />,
};

export const OneWear: Story = {
  render: () => <WearHistoryView {...LOADED} periods={periods(WEARS.slice(1, 2))} more="done" />,
};

export const LoadingMore: Story = {
  render: () => <WearHistoryView {...LOADED} more="loading" />,
};

export const MoreFailed: Story = { render: () => <WearHistoryView {...LOADED} more="failed" /> };

export const AllLoaded: Story = { render: () => <WearHistoryView {...LOADED} more="done" /> };

export const Stress: Story = {
  render: () => (
    <div style={{ width: "min(100%, 20rem)" }}>
      <WearHistoryView {...LOADED} periods={periods(STRESS_WEARS)} more="done" />
    </div>
  ),
};
