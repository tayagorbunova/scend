import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";
import { ColorPicker } from "./color-picker";

const meta = {
  component: ColorPicker,
  args: {
    label: "Background color",
    value: "#e0458b",
    onChange: fn(),
  },
} satisfies Meta<typeof ColorPicker>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Closed: Story = {};

export const Open: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button"));
  },
};

export const ClosedWithEscape: Story = {
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button");

    await userEvent.click(button);
    await userEvent.keyboard("{Escape}");

    await expect(button).toHaveFocus();
  },
};
