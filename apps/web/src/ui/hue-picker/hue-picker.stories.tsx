import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, screen } from "storybook/test";
import { HuePicker } from "./hue-picker";

const PRESETS = [
  { id: "#ffffff", label: "White" },
  { id: "#808080", label: "Grey" },
];

const meta = {
  component: HuePicker,
  args: {
    label: "Folder colour",
    value: "#e0458b",
    presets: PRESETS,
    toSwatchColor: (hex: string) => hex,
    onChange: fn(),
  },
} satisfies Meta<typeof HuePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const Open: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Folder colour" }));

    await expect(await screen.findByRole("slider", { name: "Hue" })).toBeVisible();
  },
};

export const PresetPicked: Story = {
  tags: TEST_ONLY,
  args: { value: "#808080" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Folder colour" }));

    await expect(await screen.findByRole("radio", { name: "Grey" })).toBeChecked();
  },
};

export const FocusVisible: Story = {
  tags: TEST_ONLY,
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const Disabled: Story = {
  args: { isDisabled: true },
};

export const SwatchHovered: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("button", { name: "Folder colour" }));
  },
};

export const SwatchPressed: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.pointer({
      keys: "[MouseLeft>]",
      target: canvas.getByRole("button", { name: "Folder colour" }),
    });
  },
};

export const PresetHovered: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Folder colour" }));
    await userEvent.hover(await screen.findByRole("radio", { name: "White" }));
  },
};
