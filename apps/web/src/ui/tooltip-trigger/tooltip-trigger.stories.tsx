import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "../button";
import { TooltipTrigger } from "./tooltip-trigger";

const meta = {
  component: TooltipTrigger,
  parameters: { controls: { exclude: ["children"] } },
  args: {
    label: "Add text",
    placement: "top",
    children: <Button variant="secondary">Hover or focus me</Button>,
  },
  argTypes: {
    placement: { control: "inline-radio", options: ["top", "bottom", "left", "right"] },
  },
} satisfies Meta<typeof TooltipTrigger>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const ShownOnFocus: Story = {
  tags: TEST_ONLY,
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};
