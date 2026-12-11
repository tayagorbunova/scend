import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fn, waitFor } from "storybook/test";
import { ImageTile, PendingImageTile } from "./image-tile";

function drawBottle(width: number, height: number, colour: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect x="${width * 0.2}" width="${width * 0.6}" height="${height}" rx="${width * 0.1}" fill="${colour}"/></svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const BOTTLE = drawBottle(300, 600, "#c9a54a");

const meta = {
  component: ImageTile,
  parameters: { controls: { exclude: ["src", "onChange"] } },
  args: {
    src: BOTTLE,
    label: "Image 1",
    isSelected: false,
    onChange: fn(),
  },
  render: function Render(args) {
    const [isSelected, setIsSelected] = useState(args.isSelected);

    return (
      <ImageTile
        {...args}
        isSelected={isSelected}
        onChange={(next) => {
          setIsSelected(next);
          args.onChange(next);
        }}
      />
    );
  },
} satisfies Meta<typeof ImageTile>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div style={{ display: "flex", gap: "0.5rem" }}>
      <ImageTile {...args} />
      <ImageTile {...args} label="Image 2" isSelected />
      <ImageTile {...args} label="Image 3" src={drawBottle(1600, 60, "#2b5ba8")} />
      <ImageTile {...args} label="Image 4" src={drawBottle(60, 1600, "#5f8f5b")} />
      <ImageTile {...args} label="Image 5" src="/missing-image.png" />
      <PendingImageTile label="Uploading…" />
    </div>
  ),
};

export const MissingImage: Story = {
  tags: TEST_ONLY,
  args: { src: "/missing-image.png" },
  play: async ({ canvas }) => {
    const tile = canvas.getByRole("button", { name: "Image 1" });

    await waitFor(() => expect(tile.querySelector("img")).toBeNull());
  },
};

export const Hovered: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("button"));
  },
};

export const Pressed: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.pointer({ keys: "[MouseLeft>]", target: canvas.getByRole("button") });
  },
};

export const FocusVisible: Story = {
  tags: TEST_ONLY,
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const Pending: Story = {
  tags: TEST_ONLY,
  render: () => <PendingImageTile label="Making your cutout…" />,
};
