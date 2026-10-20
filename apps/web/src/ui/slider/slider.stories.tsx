import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { Slider } from "./slider";

const meta = {
  component: Slider,
  args: {
    label: "Noise",
    value: 0.25,
    minValue: 0,
    maxValue: 1,
    step: 0.01,
    formatOptions: { style: "percent" },
    onChange: fn(),
  },
} satisfies Meta<typeof Slider>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Hovered: Story = {
  play: async ({ canvas, userEvent }) => {
    const thumb = canvas.getByRole("slider").closest("[data-rac]");

    if (thumb) {
      await userEvent.hover(thumb);
    }
  },
};

export const FocusVisible: Story = {
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const Disabled: Story = { args: { isDisabled: true } };
