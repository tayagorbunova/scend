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

const hoverButton: Story["play"] = async ({ canvas, userEvent }) => {
  await userEvent.hover(canvas.getByRole("button"));
};

const pressButton: Story["play"] = async ({ canvas, userEvent }) => {
  await userEvent.pointer({ keys: "[MouseLeft>]", target: canvas.getByRole("button") });
};

const focusButtonWithKeyboard: Story["play"] = async ({ userEvent }) => {
  await userEvent.tab();
};

export const Primary: Story = {};

export const PrimaryHovered: Story = {
  play: hoverButton,
};

export const PrimaryPressed: Story = {
  play: pressButton,
};

export const PrimaryFocusVisible: Story = {
  play: focusButtonWithKeyboard,
};

export const Disabled: Story = {
  args: {
    isDisabled: true,
  },
};

export const Pending: Story = {
  args: {
    isPending: true,
  },
};

export const Secondary: Story = {
  args: {
    variant: "secondary",
    children: "Cancel",
  },
};

export const SecondaryHovered: Story = {
  args: {
    variant: "secondary",
    children: "Cancel",
  },
  play: hoverButton,
};

export const SecondaryPressed: Story = {
  args: {
    variant: "secondary",
    children: "Cancel",
  },
  play: pressButton,
};

export const SecondaryFocusVisible: Story = {
  args: {
    variant: "secondary",
    children: "Cancel",
  },
  play: focusButtonWithKeyboard,
};

export const SecondaryDisabled: Story = {
  args: {
    variant: "secondary",
    children: "Cancel",
    isDisabled: true,
  },
};

export const SecondaryPending: Story = {
  args: {
    variant: "secondary",
    children: "Save as draft",
    isPending: true,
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
