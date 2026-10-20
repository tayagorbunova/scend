import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { IconButton } from "../icon-button";
import { ImageIcon, LayersIcon, TextIcon } from "../icons";
import { Toolbar } from "./toolbar";

const meta = {
  component: Toolbar,
  args: {
    label: "Stamp tools",
    children: (
      <>
        <IconButton variant="ghost" label="Layers">
          <LayersIcon />
        </IconButton>
        <IconButton variant="ghost" label="Add text">
          <TextIcon />
        </IconButton>
        <IconButton variant="ghost" label="Photo">
          <ImageIcon />
        </IconButton>
      </>
    ),
  },
} satisfies Meta<typeof Toolbar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ArrowKeyNavigation: Story = {
  play: async ({ userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
  },
};
