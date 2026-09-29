import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Slider from "./slider";

const meta = {
  title: "UI/Slider",
  component: Slider,
  args: {
    label: "Noise",
    defaultValue: 0.25,
    minValue: 0,
    maxValue: 1,
    step: 0.01,
    formatOptions: { style: "percent" },
  },
} satisfies Meta<typeof Slider>;

export default meta;

export const Default: StoryObj<typeof meta> = {};

export const Disabled: StoryObj<typeof meta> = {
  args: {
    isDisabled: true,
  },
};
