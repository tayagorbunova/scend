import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import ColorPicker from "./color-picker";

const meta = {
  title: "UI/ColorPicker",
  component: ColorPicker,
  args: {
    label: "Background color",
    value: "#1e3a8a",
    onChange: () => {},
    placement: "right top",
    tooltipPlacement: "bottom",
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);

    return <ColorPicker {...args} value={value} onChange={setValue} />;
  },
} satisfies Meta<typeof ColorPicker>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Closed: Story = {};

export const Hovered: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("button", { name: "Background color" }));
  },
};

export const FocusVisible: Story = {
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const Open: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Background color" }));
  },
};

export const LightColor: Story = {
  args: {
    value: "#f2f2f2",
  },
};
