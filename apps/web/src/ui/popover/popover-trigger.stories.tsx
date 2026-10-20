import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { IconButton } from "../icon-button";
import { EffectIcon } from "../icons";
import { PopoverTrigger } from "./popover-trigger";

const meta = {
  component: PopoverTrigger,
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

export const Closed: Story = {};

export const Open: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button"));
  },
};
