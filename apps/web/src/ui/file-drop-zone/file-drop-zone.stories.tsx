import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import FileDropZone from "./file-drop-zone";

const meta = {
  title: "UI/FileDropZone",
  component: FileDropZone,
  args: {
    label: "Upload photo",
    dropLabel: "Drop or paste a photo",
    acceptedFileTypes: ["image/jpeg", "image/png", "image/webp"],
    onSelect: () => {},
    children: ({ isDropTarget, isHovered, isFocusVisible }) => {
      let state = "Drop a photo here, or click to choose one";
      let border = "1px dashed currentColor";

      if (isDropTarget) {
        state = "Release to drop";
      } else if (isHovered) {
        state = "Click to choose a photo";
      }

      if (isFocusVisible) {
        border = "3px solid var(--color-focus-ring)";
      }

      return (
        <span
          style={{
            display: "grid",
            placeItems: "center",
            height: "10rem",
            border,
          }}
        >
          {state}
        </span>
      );
    },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "18rem" }}>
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
    await userEvent.hover(canvas.getByText("Drop a photo here, or click to choose one"));
  },
};

export const FocusVisible: Story = {
  play: async ({ userEvent }) => {
    await userEvent.tab();
    await userEvent.tab();
  },
};
