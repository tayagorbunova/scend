import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { LogoLink } from "./logo-link";

const meta = {
  component: LogoLink,
  args: { href: "/collection" },
} satisfies Meta<typeof LogoLink>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Scend" })).toHaveAttribute(
      "href",
      "/collection",
    );
  },
};

export const Hovered: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("link"));
  },
};

export const Pressed: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.pointer({ keys: "[MouseLeft>]", target: canvas.getByRole("link") });
  },
};

export const FocusVisible: Story = {
  tags: TEST_ONLY,
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};
