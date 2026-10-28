import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { FileButton } from "./file-button";

const meta = {
  component: FileButton,
  args: {
    variant: "secondary",
    children: "Add photo",
    isDisabled: false,
    isPending: false,
    acceptedFileTypes: ["image/jpeg", "image/png", "image/webp"],
    onSelect: fn(),
  },
  argTypes: {
    children: { control: "text" },
    variant: { control: "inline-radio", options: ["primary", "secondary"] },
    isDisabled: { control: "boolean" },
    isPending: { control: "boolean" },
  },
} satisfies Meta<typeof FileButton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, max-content)", gap: "1rem" }}>
      <FileButton {...args} />
      <FileButton {...args} isPending />
      <FileButton {...args} isDisabled />
    </div>
  ),
};
