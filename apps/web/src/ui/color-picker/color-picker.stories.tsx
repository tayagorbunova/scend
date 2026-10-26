import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, screen, waitFor } from "storybook/test";
import { ColorPicker } from "./color-picker";

const meta = {
  component: ColorPicker,
  parameters: {
    controls: { exclude: ["placement", "tooltipPlacement", "triggerRef", "onChange"] },
  },
  args: {
    label: "Background color",
    value: "#e0458b",
    onChange: fn(),
  },
} satisfies Meta<typeof ColorPicker>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const FocusVisible: Story = {
  tags: TEST_ONLY,
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const Open: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button"));

    await expect(screen.getByRole("slider", { name: "Hue" })).toBeInTheDocument();
  },
};

export const ClosedWithEscape: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button");

    await userEvent.click(button);
    await userEvent.keyboard("{Escape}");

    await waitFor(() => expect(button).toHaveFocus());
  },
};
