import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "./button";

const meta = {
  component: Button,
  args: {
    children: "Sign in",
  },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

const hover: Story["play"] = async ({ canvas, userEvent }) => {
  await userEvent.hover(canvas.getByRole("button"));
};

const press: Story["play"] = async ({ canvas, userEvent }) => {
  await userEvent.pointer({ keys: "[MouseLeft>]", target: canvas.getByRole("button") });
};

const focusWithKeyboard: Story["play"] = async ({ userEvent }) => {
  await userEvent.tab();
};

const SECONDARY_ARGS = {
  variant: "secondary",
  children: "Create an account",
} satisfies Story["args"];

export const Primary: Story = {};

export const PrimaryHovered: Story = {
  play: hover,
};

export const PrimaryPressed: Story = {
  play: press,
};

export const PrimaryFocusVisible: Story = {
  play: focusWithKeyboard,
};

export const PrimaryDisabled: Story = {
  args: { isDisabled: true },
};

export const PrimaryPending: Story = {
  args: { isPending: true },
};

export const Secondary: Story = {
  args: SECONDARY_ARGS,
};

export const SecondaryHovered: Story = {
  args: SECONDARY_ARGS,
  play: hover,
};

export const SecondaryPressed: Story = {
  args: SECONDARY_ARGS,
  play: press,
};

export const SecondaryFocusVisible: Story = {
  args: SECONDARY_ARGS,
  play: focusWithKeyboard,
};

export const SecondaryDisabled: Story = {
  args: { ...SECONDARY_ARGS, isDisabled: true },
};

export const SecondaryPending: Story = {
  args: { ...SECONDARY_ARGS, isPending: true },
};
