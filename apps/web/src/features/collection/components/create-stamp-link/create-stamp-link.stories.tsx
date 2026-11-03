import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { CSSProperties } from "react";
import { CreateStampLink } from "./create-stamp-link";

const COLLECTION_STYLE = {
  "--collection-stamp-width": "10rem",
  padding: "2rem",
  background: "var(--color-background)",
} as CSSProperties;

const meta = {
  component: CreateStampLink,
  parameters: { controls: { disable: true } },
  decorators: [
    (Story) => (
      <div style={COLLECTION_STYLE}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CreateStampLink>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const Hovered: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("link", { name: "Create a Scend" }));
  },
};

export const Pressed: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.pointer({
      keys: "[MouseLeft>]",
      target: canvas.getByRole("link", { name: "Create a Scend" }),
    });
  },
};

export const FocusVisible: Story = {
  tags: TEST_ONLY,
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};
