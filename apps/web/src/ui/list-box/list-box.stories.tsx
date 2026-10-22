import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { ImageIcon, TextIcon } from "../icons";
import { ListBox } from "./list-box";

const meta = {
  component: ListBox,
  args: {
    label: "Stamp layers",
    items: [
      { id: "photo", label: "Bottle", icon: <ImageIcon /> },
      { id: "brand", label: "Byredo", icon: <TextIcon /> },
      { id: "name", label: "A very long fragrance name that doesn't fit", icon: <TextIcon /> },
    ],
    selectedId: null,
    onSelect: fn(),
  },
} satisfies Meta<typeof ListBox>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Selected: Story = { args: { selectedId: "brand" } };

export const Hovered: Story = {
  args: { selectedId: "brand" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("option", { name: "Bottle" }));
  },
};

export const FocusVisible: Story = {
  args: { selectedId: "brand" },
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};
