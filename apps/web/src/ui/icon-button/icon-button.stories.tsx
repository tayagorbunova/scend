import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import IconButton from "./icon-button";

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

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
