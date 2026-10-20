import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { FileDropZone } from "./file-drop-zone";

const meta = {
  component: FileDropZone,
  args: {
    label: "Upload photo",
    dropLabel: "Drop or paste a photo",
    acceptedFileTypes: ["image/jpeg", "image/png", "image/webp"],
    onSelect: fn(),
    children: ({ isDropTarget, isHovered }) => (
      <span
        style={{
          display: "grid",
          placeItems: "center",
          height: "10rem",
          border: `1px ${isDropTarget || isHovered ? "solid" : "dashed"} currentColor`,
        }}
      >
        Upload photo
      </span>
    ),
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "18rem", padding: "1rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FileDropZone>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Hovered: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("button", { name: "Upload photo" }));
  },
};

export const FocusVisible: Story = {
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};
