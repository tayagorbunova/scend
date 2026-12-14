import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { IconButton } from "../icon-button";
import { EffectIcon, PlusIcon } from "../icons";
import { PopoverTrigger } from "./popover-trigger";

const meta = {
  component: PopoverTrigger,
  parameters: {
    controls: { exclude: ["trigger", "titleAction", "children", "placement", "triggerRef"] },
  },
  args: {
    title: "Effects",
    trigger: (
      <IconButton variant="ghost" label="Effects">
        <EffectIcon />
      </IconButton>
    ),
    children: <p>Popover content</p>,
  },
} satisfies Meta<typeof PopoverTrigger>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const Open: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button"));
  },
};

export const WithTitleAction: Story = {
  tags: TEST_ONLY,
  args: {
    title: "Images",
    titleAction: (
      <IconButton label="Add image" size="sm">
        <PlusIcon />
      </IconButton>
    ),
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button"));
  },
};

export const FullBleed: Story = {
  tags: TEST_ONLY,
  args: {
    title: "Layers",
    isFullBleed: true,
    children: (
      <p style={{ margin: 0, padding: "0.5rem 0.75rem", background: "#f3ecef" }}>
        Content that reaches the sides and the bottom
      </p>
    ),
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button"));
  },
};
