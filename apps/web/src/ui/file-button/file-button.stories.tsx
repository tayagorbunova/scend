import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { FileButton } from "./file-button";

const meta = {
  component: FileButton,
  args: {
    variant: "secondary",
    children: "Add photo",
    acceptedFileTypes: ["image/jpeg", "image/png", "image/webp"],
    onSelect: fn(),
  },
} satisfies Meta<typeof FileButton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Pending: Story = { args: { isPending: true } };

export const Disabled: Story = { args: { isDisabled: true } };
