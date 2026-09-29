import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { BinIcon, CloseIcon } from "../icons";
import IconButton from "./icon-button";

const meta = {
  title: "UI/IconButton",
  component: IconButton,
  args: {
    label: "Close",
    children: <CloseIcon />,
  },
} satisfies Meta<typeof IconButton>;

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

export const Tertiary: Story = {};

export const TertiaryHovered: Story = {
  play: hoverButton,
};

export const TertiaryPressed: Story = {
  play: pressButton,
};

export const TertiaryFocusVisible: Story = {
  play: focusButtonWithKeyboard,
};

export const Disabled: Story = {
  args: {
    isDisabled: true,
  },
};

export const Brand: Story = {
  args: {
    variant: "brand",
    label: "Save",
  },
};

export const BrandHovered: Story = {
  args: {
    variant: "brand",
    label: "Save",
  },
  play: hoverButton,
};

export const BrandPending: Story = {
  args: {
    variant: "brand",
    label: "Save",
    isPending: true,
  },
};

export const Ghost: Story = {
  args: {
    variant: "ghost",
  },
};

export const GhostHovered: Story = {
  args: {
    variant: "ghost",
  },
  play: hoverButton,
};

export const GhostPressed: Story = {
  args: {
    variant: "ghost",
  },
  play: pressButton,
};

export const GhostWithTooltip: Story = {
  args: {
    variant: "ghost",
    tooltipPlacement: "top",
  },
  play: focusButtonWithKeyboard,
};

export const Danger: Story = {
  args: {
    variant: "danger",
    label: "Delete stamp",
    children: <BinIcon />,
  },
};

export const DangerHovered: Story = {
  args: {
    variant: "danger",
    label: "Delete stamp",
    children: <BinIcon />,
  },
  play: hoverButton,
};
