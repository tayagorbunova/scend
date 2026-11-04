import { useSelectedLayoutSegment } from "@storybook/nextjs-vite/navigation.mock";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { WearPrompt } from "./wear-prompt";

const meta = {
  component: WearPrompt,
  parameters: { controls: { disable: true }, nextjs: { appDirectory: true } },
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
  beforeEach: () => {
    useSelectedLayoutSegment.mockReturnValue("history");
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Log what you're wearing" })).toHaveAttribute(
      "href",
      "/history/new",
    );
  },
};

export const PanelOpen: Story = {
  beforeEach: () => {
    useSelectedLayoutSegment.mockReturnValue("(panel)");
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("link")).not.toBeInTheDocument();
  },
};

export const NarrowestWidth: Story = {
  beforeEach: () => {
    useSelectedLayoutSegment.mockReturnValue("history");
  },
  decorators: [
    (Story) => (
      <div style={{ width: "min(100%, 17rem)" }}>
        <Story />
      </div>
    ),
  ],
};
