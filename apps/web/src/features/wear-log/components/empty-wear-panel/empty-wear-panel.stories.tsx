import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { EmptyWearPanel } from "./empty-wear-panel";

const meta = {
  component: EmptyWearPanel,
  parameters: { controls: { disable: true } },
  args: { kind: "new" },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "32rem", background: "var(--color-surface)" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof EmptyWearPanel>;

export default meta;

type Story = StoryObj<typeof meta>;

export const New: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "New wear" })).toHaveFocus();
  },
};

export const Edit: Story = {
  args: { kind: "edit" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "Edit wear" })).toHaveFocus();
  },
};
