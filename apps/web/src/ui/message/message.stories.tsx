import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Message from "./message";

const meta = {
  title: "UI/Message",
  component: Message,
} satisfies Meta<typeof Message>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Status: Story = {
  args: {
    kind: "status",
    children: "Checking your session…",
  },
};

export const Alert: Story = {
  args: {
    kind: "alert",
    children: "Could not sign in. Check your email and password and try again.",
  },
};
