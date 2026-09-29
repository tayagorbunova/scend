import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import AccentRing from "./accent-ring";

const meta = {
  title: "UI/AccentRing",
  component: AccentRing,
} satisfies Meta<typeof AccentRing>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Drawn: Story = {
  decorators: [
    (Story) => (
      <div
        data-hovered
        style={{
          position: "relative",
          width: "14rem",
          height: "3.25rem",
          borderRadius: "6.25rem",
          background: "var(--color-action-primary)",
        }}
      >
        <Story />
      </div>
    ),
  ],
};

export const Rounded: Story = {
  args: {
    shape: "rounded",
  },
  decorators: [
    (Story) => (
      <div
        data-hovered
        style={{
          position: "relative",
          width: "2.75rem",
          height: "2.75rem",
          borderRadius: "0.5rem",
          background: "var(--color-action-tertiary)",
        }}
      >
        <Story />
      </div>
    ),
  ],
};
