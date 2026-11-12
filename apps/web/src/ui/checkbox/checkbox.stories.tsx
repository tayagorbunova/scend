import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { fn } from "storybook/test";
import { Checkbox } from "./checkbox";

const meta = {
  component: Checkbox,
  parameters: { controls: { exclude: ["onChange"] } },
  args: {
    children: "Remove background",
    isSelected: true,
    isDisabled: false,
    onChange: fn(),
  },
  render: function Render(args) {
    const [isSelected, setIsSelected] = useState(args.isSelected);

    return (
      <Checkbox
        {...args}
        isSelected={isSelected}
        onChange={(next) => {
          setIsSelected(next);
          args.onChange(next);
        }}
      />
    );
  },
} satisfies Meta<typeof Checkbox>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", maxWidth: "12rem" }}>
      <Checkbox {...args} />
      <Checkbox {...args} isSelected={false} />
      <Checkbox {...args} isDisabled />
      <Checkbox {...args} isSelected={false} isDisabled />
      <Checkbox {...args}>Remove the background from every photo you pick from now on</Checkbox>
    </div>
  ),
};

export const Hovered: Story = {
  tags: TEST_ONLY,
  args: { isSelected: false },
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("checkbox"));
  },
};

export const Pressed: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.pointer({
      keys: "[MouseLeft>]",
      target: canvas.getByText("Remove background"),
    });
  },
};

export const FocusVisible: Story = {
  tags: TEST_ONLY,
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};
