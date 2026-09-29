import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ImageIcon, TextIcon } from "../icons";
import ListBox from "./list-box";

const meta = {
  title: "UI/ListBox",
  component: ListBox,
  args: {
    label: "Stamp layers",
    items: [
      { id: "image", label: "Bottle", icon: <ImageIcon /> },
      { id: "brand", label: "Jo Malone", icon: <TextIcon /> },
      { id: "name", label: "Wood Sage and Sea Salt", icon: <TextIcon /> },
    ],
    selectedKey: "image",
    onSelectionChange: () => {},
  },
  decorators: [
    (Story) => (
      <div
        style={{ width: "14.5rem", padding: "0.25rem", background: "var(--color-action-tertiary)" }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ListBox>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const NothingSelected: Story = {
  args: {
    selectedKey: null,
  },
};
