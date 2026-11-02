import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Badge } from "./badge";

const meta = {
  component: Badge,
  args: {
    tone: "accent",
    children: "In your collection",
  },
  argTypes: {
    tone: { control: "inline-radio", options: ["accent", "warning", "neutral"] },
    children: { control: "text" },
  },
} satisfies Meta<typeof Badge>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      <Badge tone="accent">In your collection</Badge>
      <Badge tone="warning">Draft in progress</Badge>
      <Badge tone="neutral">Added by you</Badge>
    </div>
  ),
};
