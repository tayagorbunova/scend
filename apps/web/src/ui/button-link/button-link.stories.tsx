import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import ButtonLink from "./button-link";

const meta = {
  title: "UI/ButtonLink",
  component: ButtonLink,
  args: {
    href: "/editor",
    children: "Create a stamp",
  },
} satisfies Meta<typeof ButtonLink>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Secondary: Story = {
  args: {
    variant: "secondary",
    children: "Edit",
  },
};
