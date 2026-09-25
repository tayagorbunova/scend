import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import ColorPicker from "./color-picker";

const meta = {
  title: "UI/ColorPicker",
  component: ColorPicker,
  args: {
    label: "Background color",
    value: "#e0458b",
    onChange: () => {},
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);

    return <ColorPicker {...args} value={value} onChange={setValue} />;
  },
} satisfies Meta<typeof ColorPicker>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
