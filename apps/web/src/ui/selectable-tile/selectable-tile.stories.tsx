import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { fn } from "storybook/test";
import { SelectableTile } from "./selectable-tile";

function Swatch({ colour }: { colour: string }) {
  return <span style={{ display: "block", aspectRatio: "0.7", background: colour }} />;
}

const meta = {
  component: SelectableTile,
  parameters: { controls: { exclude: ["picture", "onChange"] } },
  args: {
    picture: <Swatch colour="#c8344a" />,
    title: "Baccarat Rouge 540",
    caption: "Maison Francis Kurkdjian",
    tilt: "right",
    isSelected: false,
    isDisabled: false,
    onChange: fn(),
  },
  argTypes: {
    tilt: { control: "inline-radio", options: ["left", "right"] },
  },
  decorators: [
    (Story) => (
      <div style={{ width: "5.5rem" }}>
        <Story />
      </div>
    ),
  ],
  render: function Render(args) {
    const [isSelected, setIsSelected] = useState(args.isSelected);

    return (
      <SelectableTile
        {...args}
        isSelected={isSelected}
        onChange={(next) => {
          setIsSelected(next);
          args.onChange(next);
        }}
      />
    );
  },
} satisfies Meta<typeof SelectableTile>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  decorators: [
    (Story) => (
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 5.5rem)", gap: "1.5rem" }}>
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <>
      <SelectableTile {...args} />
      <SelectableTile {...args} picture={<Swatch colour="#2b5ba8" />} tilt="left" isSelected />
      <SelectableTile {...args} picture={<Swatch colour="#5f8f5b" />} isDisabled />
      <SelectableTile
        {...args}
        picture={<Swatch colour="#e39a1c" />}
        title="Mademoiselle Intense Extraordinaire Absolue Édition Limitée"
        caption="ディオール・パルファン・クリスチャン"
      />
    </>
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
