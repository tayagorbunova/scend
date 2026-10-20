import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CloseIcon } from "../icons";
import { IconButtonLink } from "./icon-button-link";

const meta = {
  component: IconButtonLink,
  args: {
    href: "/collection",
    label: "Close",
    children: <CloseIcon />,
  },
} satisfies Meta<typeof IconButtonLink>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Hovered: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("link"));
  },
};

export const Pressed: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.pointer({ keys: "[MouseLeft>]", target: canvas.getByRole("link") });
  },
};

export const FocusVisible: Story = {
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};
