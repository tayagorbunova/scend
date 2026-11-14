import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { STORY_STAMPS } from "@/lib/story-stamps";
import { PickGrid } from "./pick-grid";

const meta = {
  component: PickGrid,
  args: {
    stamps: STORY_STAMPS.slice(0, 6),
    query: "",
    pickedIds: [STORY_STAMPS[1].id, STORY_STAMPS[3].id],
    isDisabled: false,
    onToggle: fn(),
  },
  decorators: [
    (Story) => (
      <div style={{ containerType: "inline-size", width: "32rem", maxWidth: "100%" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PickGrid>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const NoSearchMatch: Story = {
  args: { stamps: [], query: "baccarat" },
};

export const NoStamps: Story = {
  args: { stamps: [] },
};

export const Saving: Story = {
  args: { isDisabled: true },
};

export const Hovered: Story = {
  tags: TEST_ONLY,
  args: { stamps: STORY_STAMPS.slice(0, 1), pickedIds: [] },
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("button"));
  },
};

export const FocusVisible: Story = {
  tags: TEST_ONLY,
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};
