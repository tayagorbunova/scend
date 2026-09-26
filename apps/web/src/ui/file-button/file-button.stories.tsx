import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import FileButton from "./file-button";

const meta = {
  title: "UI/FileButton",
  component: FileButton,
  args: {
    children: "Add photo",
    acceptedFileTypes: ["image/jpeg", "image/png", "image/webp"],
    onSelect: () => {},
  },
} satisfies Meta<typeof FileButton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Secondary: Story = {
  args: {
    variant: "secondary",
  },
};

export const Pending: Story = {
  args: {
    variant: "secondary",
    isPending: true,
    children: "Uploading…",
  },
};
