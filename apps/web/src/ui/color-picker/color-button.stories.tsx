import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { ColorButton } from "./color-button";

const meta = {
  component: ColorButton,
  parameters: { controls: { exclude: ["ref", "onPress"] } },
  args: {
    label: "Color",
    value: "#ffffff",
    onPress: fn(),
  },
} satisfies Meta<typeof ColorButton>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      <ColorButton {...args} value="#ffffff" />
      <ColorButton {...args} value="#a7d3e8" />
      <ColorButton {...args} value="#1f1d2b" />
      <ColorButton {...args} label="Couleur de la bordure" />
    </div>
  ),
};

export const Hovered: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("button"));
  },
};

export const FocusVisible: Story = {
  tags: TEST_ONLY,
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};
