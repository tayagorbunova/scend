import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Button from "./button";

const meta = {
  title: "UI/Button",
  component: Button,
  args: {
    children: "Save",
  },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Secondary: Story = {
  args: {
    variant: "secondary",
    children: "Cancel",
  },
};

export const Danger: Story = {
  args: {
    variant: "danger",
    children: "Delete",
  },
};

export const Link: Story = {
  args: {
    variant: "link",
    children: "Create an account instead",
  },
};

export const Disabled: Story = {
  args: {
    isDisabled: true,
  },
};

export const Pending: Story = {
  args: {
    isPending: true,
    children: "Saving…",
  },
};
