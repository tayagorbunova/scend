import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { WearPanelHeader } from "../wear-panel-header/wear-panel-header";
import { WearPanelSkeleton } from "./wear-panel-skeleton";

const meta = {
  component: WearPanelSkeleton,
  parameters: { controls: { disable: true } },
  decorators: [
    (Story) => (
      <section
        aria-labelledby="loading-title"
        style={{ maxWidth: "32rem", background: "var(--color-surface)" }}
      >
        <WearPanelHeader headingId="loading-title" title="Edit wear" onClose={fn()} />
        <Story />
      </section>
    ),
  ],
} satisfies Meta<typeof WearPanelSkeleton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Loading: Story = {};
