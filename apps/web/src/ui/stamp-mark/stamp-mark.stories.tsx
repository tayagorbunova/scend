import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { StampMark } from "./stamp-mark";

const meta = {
  component: StampMark,
  decorators: [
    (Story) => (
      <div style={{ width: "5rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof StampMark>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
