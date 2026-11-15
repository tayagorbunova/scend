import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { TextLink } from "./text-link";

const meta = {
  component: TextLink,
  args: { href: "/history/new", children: "Log it" },
  argTypes: { children: { control: "text" } },
} satisfies Meta<typeof TextLink>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "grid", gap: "1rem", maxWidth: "16rem" }}>
      <p>
        Wearing it today? <TextLink href="/history/new">Log it</TextLink>
      </p>
      <p style={{ fontSize: "var(--font-size-sm)" }}>
        Small text: <TextLink href="/history/new">Log it</TextLink>
      </p>
      <p>
        A long link wraps:{" "}
        <TextLink href="/history/new">
          Eau de Parfum Extraordinaire pour les Matins Brumeux
        </TextLink>
      </p>
    </div>
  ),
};

export const Hovered: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("link", { name: "Log it" }));
  },
};

export const FocusVisible: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();

    await expect(canvas.getByRole("link", { name: "Log it" })).toHaveFocus();
  },
};
