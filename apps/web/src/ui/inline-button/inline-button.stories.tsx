import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";
import { Message } from "../message";
import { InlineButton } from "./inline-button";

const meta = {
  component: InlineButton,
  args: { children: "Try again", onPress: fn() },
  argTypes: { children: { control: "text" } },
} satisfies Meta<typeof InlineButton>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "grid", gap: "1rem", maxWidth: "16rem" }}>
      <p>
        Couldn&apos;t load your diary. <InlineButton>Try again</InlineButton>
      </p>
      <Message kind="alert">
        A photo didn&apos;t upload. <InlineButton>Try again</InlineButton> or remove it.
      </Message>
    </div>
  ),
};

export const Hovered: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("button", { name: "Try again" }));
  },
};

export const Pressed: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.pointer({
      keys: "[MouseLeft>]",
      target: canvas.getByRole("button", { name: "Try again" }),
    });
  },
};

export const FocusVisible: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();

    await expect(canvas.getByRole("button", { name: "Try again" })).toHaveFocus();
  },
};
