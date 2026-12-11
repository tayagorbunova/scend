import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";
import { ImageIcon } from "../icons";
import { IconFileButton } from "./icon-file-button";

const meta = {
  component: IconFileButton,
  parameters: { controls: { exclude: ["children", "acceptedFileTypes", "onSelect"] } },
  args: {
    label: "Add photos",
    children: <ImageIcon />,
    variant: "ghost",
    isDisabled: false,
    allowsMultiple: false,
    acceptedFileTypes: ["image/jpeg", "image/png", "image/webp"],
    onSelect: fn(),
  },
  argTypes: {
    variant: { control: "inline-radio", options: ["tertiary", "brand", "danger", "ghost"] },
    isDisabled: { control: "boolean" },
    allowsMultiple: { control: "boolean" },
  },
} satisfies Meta<typeof IconFileButton>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, max-content)", gap: "1rem" }}>
      <IconFileButton {...args} />
      <IconFileButton {...args} isDisabled />
    </div>
  ),
};

export const SelectsOneFile: Story = {
  tags: TEST_ONLY,
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector<HTMLInputElement>('input[type="file"]');

    await expect(input).not.toHaveAttribute("multiple");
  },
};

export const SelectsSeveralFiles: Story = {
  tags: TEST_ONLY,
  args: { allowsMultiple: true },
  play: async ({ args, canvasElement, userEvent }) => {
    const input = canvasElement.querySelector<HTMLInputElement>('input[type="file"]');
    const photos = [
      new File(["a"], "one.jpg", { type: "image/jpeg" }),
      new File(["b"], "two.jpg", { type: "image/jpeg" }),
    ];

    await expect(input).toHaveAttribute("multiple");
    await userEvent.upload(input!, photos);
    await expect(args.onSelect).toHaveBeenCalledWith(photos);
  },
};

export const FocusVisible: Story = {
  tags: TEST_ONLY,
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};
