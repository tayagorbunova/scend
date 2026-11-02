import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Message } from "./message";

const meta = {
  component: Message,
  args: {
    kind: "status",
    children: "Checking your session…",
  },
  argTypes: {
    kind: { control: "inline-radio", options: ["status", "note", "alert"] },
    children: { control: "text" },
  },
} satisfies Meta<typeof Message>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "grid", gap: "1rem" }}>
      <Message kind="status">Checking your session…</Message>
      <Message kind="note">You already added this fragrance, so we&apos;ve selected it.</Message>
      <Message kind="alert">
        Could not sign in. Check your email and password and try again.
      </Message>
    </div>
  ),
};
