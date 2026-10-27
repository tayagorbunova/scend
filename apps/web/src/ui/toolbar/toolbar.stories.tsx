import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { IconButton } from "../icon-button";
import { ImageIcon, LayersIcon, TextIcon } from "../icons";
import { Toolbar } from "./toolbar";

const meta = {
  component: Toolbar,
  parameters: { controls: { exclude: ["children"] } },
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

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const ArrowKeyNavigation: Story = {
  tags: TEST_ONLY,
  play: async ({ userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
  },
};
