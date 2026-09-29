import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import IconButton from "../icon-button/icon-button";
import { EffectIcon, ImageIcon, LayersIcon, TextIcon } from "../icons";
import Toolbar from "./toolbar";

const meta = {
  title: "UI/Toolbar",
  component: Toolbar,
  args: {
    label: "Stamp tools",
    children: (
      <>
        <IconButton variant="ghost" label="Layers">
          <LayersIcon />
        </IconButton>
        <IconButton variant="ghost" label="Effects">
          <EffectIcon />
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

export const FocusVisible: Story = {
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};
