import type { Stamp } from "@scend/contracts";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { groupByDay } from "../../helpers/group-by-day";
import { createStoryWear, STORY_STAMPS } from "../../helpers/story-wears";
import { WearHistoryView } from "./wear-history-view";

const [COCO, BLEU, JADORE, WOOD, BACCARAT, SANTAL] = STORY_STAMPS;

const STAMPS_BY_ID = new Map<Stamp["id"], Stamp>(STORY_STAMPS.map((stamp) => [stamp.id, stamp]));

function isoDaysAgo(days: number) {
  const date = new Date();

  date.setDate(date.getDate() - days);

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

const WEARS = [
  createStoryWear(0, isoDaysAgo(0), [COCO], { timesOfDay: ["evening"], occasions: ["date"] }),
  createStoryWear(1, isoDaysAgo(0), [BLEU, WOOD], {
    timesOfDay: ["morning"],
    occasions: ["work"],
    moods: ["confident"],
  }),
  createStoryWear(2, isoDaysAgo(1), [JADORE], {
    weather: ["rainy"],
    temperatures: ["cool"],
    note: "Smelled even better in the rain.",
  }),
  createStoryWear(3, isoDaysAgo(3), [BACCARAT, SANTAL, COCO], { occasions: ["night-out"] }),
  createStoryWear(4, isoDaysAgo(400), [WOOD]),
];

const LOADED = {
  status: "success",
  days: groupByDay([{ items: WEARS, nextCursor: null }]),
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
  render: () => <WearHistoryView {...LOADED} days={[]} more="done" />,
};

export const OneWear: Story = {
  render: () => (
    <WearHistoryView
      {...LOADED}
      days={groupByDay([{ items: WEARS.slice(0, 1), nextCursor: null }])}
      more="done"
    />
  ),
};

export const LoadingMore: Story = {
  render: () => <WearHistoryView {...LOADED} more="loading" />,
};

export const MoreFailed: Story = { render: () => <WearHistoryView {...LOADED} more="failed" /> };

export const AllLoaded: Story = { render: () => <WearHistoryView {...LOADED} more="done" /> };
