import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { ImageIcon, TextIcon } from "../icons";
import { ListBox } from "./list-box";

const LAYERS = [
  { id: "photo", label: "Bottle", icon: <ImageIcon /> },
  { id: "brand", label: "Byredo", icon: <TextIcon /> },
  { id: "name", label: "A very long fragrance name that doesn't fit", icon: <TextIcon /> },
];

const meta = {
  component: ListBox,
  args: {
    label: "Stamp layers",
    items: LAYERS,
    selectedId: null,
    onSelect: fn(),
  },
  argTypes: {
    selectedId: { control: "inline-radio", options: LAYERS.map((layer) => layer.id) },
  },
} satisfies Meta<typeof ListBox>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div
      style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 16rem))", gap: "1rem" }}
    >
      <ListBox {...args} selectedId={null} />
      <ListBox {...args} selectedId="brand" />
    </div>
  ),
};

export const Hovered: Story = {
  tags: TEST_ONLY,
  args: { selectedId: "brand" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("option", { name: "Bottle" }));
  },
};

export const FocusVisible: Story = {
  tags: TEST_ONLY,
  args: { selectedId: "brand" },
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};
