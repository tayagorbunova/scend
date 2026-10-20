import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CheckIcon } from "../icons";
import { IconButton } from "./icon-button";

const meta = {
  component: IconButton,
  args: {
    label: "Save",
    children: <CheckIcon />,
  },
} satisfies Meta<typeof IconButton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Tertiary: Story = {};

export const Brand: Story = { args: { variant: "brand" } };

export const Danger: Story = { args: { variant: "danger" } };

export const Ghost: Story = { args: { variant: "ghost" } };

export const Hovered: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("button"));
  },
};

export const Pressed: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.pointer({ keys: "[MouseLeft>]", target: canvas.getByRole("button") });
  },
};

export const FocusVisible: Story = {
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const Disabled: Story = { args: { isDisabled: true } };

export const Pending: Story = { args: { variant: "brand", isPending: true } };

export const WithTooltip: Story = {
  args: { tooltipPlacement: "top" },
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};
