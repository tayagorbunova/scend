import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { LeaveGuardProvider } from "@/lib/leave-guard/leave-guard";
import { PanelReturnProvider } from "@/lib/panel/panel-return";
import { COLLECTION_ROUTE, fragranceLogPath, fragrancePath } from "@/lib/routes";
import { STORY_STAMPS } from "@/lib/story-stamps";
import { FragranceCard } from "../fragrance-card/fragrance-card";
import { FragranceCardTabs } from "./fragrance-card-tabs";

const [COCO] = STORY_STAMPS;

function atAddress(pathname: string) {
  return { nextjs: { appDirectory: true, navigation: { pathname } } };
}

const meta = {
  component: FragranceCardTabs,
  args: {
    fragranceId: COCO.id,
    children: <p style={{ paddingInline: "1.5rem" }}>The open tab&apos;s page.</p>,
  },
  parameters: { controls: { disable: true }, ...atAddress(fragrancePath(COCO.id)) },
  decorators: [
    (Story) => (
      <LeaveGuardProvider>
        <PanelReturnProvider href={COLLECTION_ROUTE}>
          <div style={{ maxWidth: "40rem", background: "var(--color-surface)" }}>
            <FragranceCard stamp={COCO}>
              <Story />
            </FragranceCard>
          </div>
        </PanelReturnProvider>
      </LeaveGuardProvider>
    ),
  ],
} satisfies Meta<typeof FragranceCardTabs>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Diary: Story = {};

export const Log: Story = { parameters: atAddress(fragranceLogPath(COCO.id)) };

export const TabReachesTheOpenTabAfterEdit: Story = {
  tags: TEST_ONLY,
  parameters: atAddress(fragranceLogPath(COCO.id)),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();

    await expect(canvas.getByRole("tab", { name: "Log" })).toHaveFocus();
  },
};
