import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "../button";
import { TooltipTrigger } from "./tooltip-trigger";

const meta = {
  component: TooltipTrigger,
  args: {
    label: "Add text",
    placement: "top",
    children: <Button variant="secondary">Hover or focus me</Button>,
  },
} satisfies Meta<typeof TooltipTrigger>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Hidden: Story = {};

export const ShownOnFocus: Story = {
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};
