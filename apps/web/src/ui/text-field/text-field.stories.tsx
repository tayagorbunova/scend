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
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "15rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TextField>;

export default meta;

type Story = StoryObj<typeof meta>;

function validateEmail(value: string) {
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return null;
  }

  return "Enter an email address, like name@example.com.";
}

function validatePassword(value: string) {
  if (value.length >= 8) {
    return null;
  }

  return "This password is too short.";
}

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

export const Underlined: Story = {
  args: {
    variant: "underlined",
    placeholder: undefined,
  },
};

export const UnderlinedHovered: Story = {
  args: {
    variant: "underlined",
    placeholder: undefined,
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("textbox"));
  },
};

export const UnderlinedFocused: Story = {
  args: {
    variant: "underlined",
    placeholder: undefined,
  },
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const UnderlinedWithDescription: Story = {
  args: {
    variant: "underlined",
    label: "Password",
    name: "password",
    type: "password",
    placeholder: undefined,
    description: "Use 8–128 characters.",
  },
};

export const UnderlinedInvalid: Story = {
  args: {
    variant: "underlined",
    placeholder: undefined,
    defaultValue: "taya@",
    validationBehavior: "aria",
    validate: validateEmail,
  },
};

export const UnderlinedInvalidFocused: Story = {
  args: {
    variant: "underlined",
    placeholder: undefined,
    defaultValue: "taya@",
    validationBehavior: "aria",
    validate: validateEmail,
  },
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const UnderlinedInvalidWithDescription: Story = {
  args: {
    variant: "underlined",
    label: "Password",
    name: "password",
    type: "password",
    placeholder: undefined,
    description: "Use 8–128 characters.",
    defaultValue: "abc",
    validationBehavior: "aria",
    validate: validatePassword,
  },
};

export const UnderlinedDisabled: Story = {
  args: {
    variant: "underlined",
    placeholder: undefined,
    defaultValue: "taya@example.com",
    isDisabled: true,
  },
};
