import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { fn } from "storybook/test";
import { GridIcon } from "../icons";
import { IconToggleButton } from "./icon-toggle-button";

const meta = {
  component: IconToggleButton,
  parameters: { controls: { exclude: ["children", "onChange", "tooltipPlacement"] } },
  args: {
    label: "Grid",
    tooltipPlacement: "top",
    isSelected: false,
    onChange: fn(),
    children: <GridIcon />,
  },
  render: function Render(args) {
    const [isSelected, setIsSelected] = useState(args.isSelected);

    return (
      <IconToggleButton
        {...args}
        isSelected={isSelected}
        onChange={(next) => {
          setIsSelected(next);
          args.onChange(next);
        }}
      />
    );
  },
} satisfies Meta<typeof IconToggleButton>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "flex", gap: "1rem" }}>
      <IconToggleButton label="Grid" tooltipPlacement="top" isSelected={false} onChange={fn()}>
        <GridIcon />
      </IconToggleButton>
      <IconToggleButton label="Grid" tooltipPlacement="top" isSelected onChange={fn()}>
        <GridIcon />
      </IconToggleButton>
    </div>
  ),
};

export const Hovered: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("button"));
  },
};

export const Pressed: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.pointer({ keys: "[MouseLeft>]", target: canvas.getByRole("button") });
  },
};

export const FocusVisible: Story = {
  tags: TEST_ONLY,
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const SelectedFocusVisible: Story = {
  tags: TEST_ONLY,
  args: { isSelected: true },
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};
