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
    isDisabled: false,
    onChange: fn(),
  },
  argTypes: {
    value: { control: "number" },
    minValue: { control: "number" },
    maxValue: { control: "number" },
    step: { control: "number" },
    isDisabled: { control: "boolean" },
  },
} satisfies Meta<typeof Slider>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 12rem)", gap: "2rem" }}>
      <Slider {...args} />
      <Slider {...args} isDisabled />
    </div>
  ),
};

export const Hovered: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    const thumb = canvas.getByRole("slider").closest("[data-rac]");

    if (thumb) {
      await userEvent.hover(thumb);
    }
  },
};

export const FocusVisible: Story = {
  tags: TEST_ONLY,
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};
