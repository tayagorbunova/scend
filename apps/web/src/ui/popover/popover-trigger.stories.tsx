import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import IconButton from "../icon-button/icon-button";
import { LayersIcon } from "../icons";
import PopoverTrigger from "./popover-trigger";

const meta = {
  title: "UI/PopoverTrigger",
  component: PopoverTrigger,
  args: {
    title: "Layers",
    trigger: (
      <IconButton variant="ghost" label="Layers">
        <LayersIcon />
      </IconButton>
    ),
    children: <p style={{ padding: "0 0.5rem" }}>Panel content</p>,
  },
  decorators: [
    (Story) => (
      <div style={{ paddingTop: "10rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PopoverTrigger>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Closed: Story = {};

export const Open: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Layers" }));
  },
};
