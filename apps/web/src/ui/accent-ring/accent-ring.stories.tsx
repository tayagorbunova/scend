import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import AccentRing from "./accent-ring";

const meta = {
  title: "UI/AccentRing",
  component: AccentRing,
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
} satisfies Meta<typeof AccentRing>;

export default meta;

export const Drawn: StoryObj<typeof meta> = {};
