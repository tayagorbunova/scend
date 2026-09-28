import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Avatar from "./avatar";

const meta = {
  title: "UI/Avatar",
  component: Avatar,
  args: {
    name: "Taya G.",
  },
} satisfies Meta<typeof Avatar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const TwoWords: Story = {};

export const OneWord: Story = {
  args: {
    name: "Taya",
  },
};
