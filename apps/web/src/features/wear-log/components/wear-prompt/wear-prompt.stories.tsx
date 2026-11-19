import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { WearPrompt } from "./wear-prompt";

function atHistory(query: Record<string, string> = {}) {
  return { nextjs: { navigation: { pathname: "/history", query } } };
}

const meta = {
  component: WearPrompt,
  parameters: { controls: { disable: true }, ...atHistory() },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "40rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof WearPrompt>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Log what you're wearing" })).toHaveAttribute(
      "href",
      "/history?panel=wear/new",
    );
  },
};

export const PanelOpen: Story = {
  parameters: atHistory({ panel: "wear/new" }),
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("link")).not.toBeInTheDocument();
  },
};

export const NarrowestWidth: Story = {
  decorators: [
    (Story) => (
      <div style={{ width: "min(100%, 17rem)" }}>
        <Story />
      </div>
    ),
  ],
};
