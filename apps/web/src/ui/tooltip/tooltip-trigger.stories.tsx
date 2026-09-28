import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import IconButton from "../icon-button/icon-button";
import { LayersIcon } from "../icons";
import TooltipTrigger from "./tooltip-trigger";

const meta = {
  title: "UI/TooltipTrigger",
  component: TooltipTrigger,
  args: {
    label: "Layers",
    children: (
      <IconButton variant="ghost" label="Layers">
        <LayersIcon />
      </IconButton>
    ),
  },
  decorators: [
    (Story) => (
      <div style={{ padding: "4rem 8rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TooltipTrigger>;

export default meta;

type Story = StoryObj<typeof meta>;

const focusButtonWithKeyboard: Story["play"] = async ({ userEvent }) => {
  await userEvent.tab();
};

export const Closed: Story = {};

export const Open: Story = {
  play: focusButtonWithKeyboard,
};

export const OpenOnLeft: Story = {
  args: {
    placement: "left",
  },
  play: focusButtonWithKeyboard,
};
