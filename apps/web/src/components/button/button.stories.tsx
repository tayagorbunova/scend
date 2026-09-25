import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Button from "./button";

const meta = {
  title: "Components/Button",
  component: Button,
  args: {
    children: "Save",
  },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Disabled: Story = {
  args: {
    isDisabled: true,
  },
};
