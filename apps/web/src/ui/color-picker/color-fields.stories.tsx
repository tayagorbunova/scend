import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { fn } from "storybook/test";
import { ColorFields } from "./color-fields";

const meta = {
  component: ColorFields,
  parameters: { controls: { exclude: ["onChange"] } },
  args: {
    value: "#a7d3e8",
    onChange: fn(),
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "14rem" }}>
        <Story />
      </div>
    ),
  ],
  render: function Render(args) {
    const [value, setValue] = useState(args.value);

    function change(hex: string) {
      setValue(hex);
      args.onChange(hex);
    }

    return <ColorFields value={value} onChange={change} />;
  },
} satisfies Meta<typeof ColorFields>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
