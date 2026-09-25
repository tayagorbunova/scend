import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import TextField from "./text-field";

const meta = {
  title: "UI/TextField",
  component: TextField,
  args: {
    label: "Email",
    name: "email",
    type: "email",
    placeholder: "you@example.com",
  },
} satisfies Meta<typeof TextField>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithDescription: Story = {
  args: {
    label: "Password",
    name: "password",
    type: "password",
    placeholder: "",
    description: "Use 8–128 characters.",
  },
};

export const Invalid: Story = {
  args: {
    isInvalid: true,
  },
};

export const Disabled: Story = {
  args: {
    isDisabled: true,
  },
};

export const Multiline: Story = {
  args: {
    label: "Text",
    name: "text",
    type: undefined,
    placeholder: "",
    multiline: true,
    rows: 3,
  },
};
