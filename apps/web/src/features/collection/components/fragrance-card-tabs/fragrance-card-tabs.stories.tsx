import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { LeaveGuardProvider } from "@/lib/leave-guard/leave-guard";
import { withQueryClient } from "@/lib/story-query-client";
import { STORY_STAMPS } from "@/lib/story-stamps";
import { FragranceCard } from "../fragrance-card/fragrance-card";
import { FragranceCardTabs } from "./fragrance-card-tabs";

const [COCO] = STORY_STAMPS;

const meta = {
  component: FragranceCardTabs,
  args: {
    fragranceId: COCO.id,
    view: "diary",
    children: () => <p style={{ paddingInline: "1.5rem" }}>The open tab&apos;s page.</p>,
  },
  parameters: { controls: { disable: true } },
  decorators: [
    (Story) => (
      <LeaveGuardProvider>
        <div style={{ maxWidth: "40rem", background: "var(--color-surface)" }}>
          <FragranceCard stamp={COCO}>
            <Story />
          </FragranceCard>
        </div>
      </LeaveGuardProvider>
    ),
    withQueryClient(),
  ],
} satisfies Meta<typeof FragranceCardTabs>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Diary: Story = {};

export const Log: Story = { args: { view: "log" } };

export const TabReachesTheOpenTabAfterDelete: Story = {
  tags: TEST_ONLY,
  args: { view: "log" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();

    await expect(canvas.getByRole("tab", { name: "Log" })).toHaveFocus();
  },
};
