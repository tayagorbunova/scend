import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import TextField from "./text-field";

const meta = {
  title: "UI/TextField",
  component: TextField,
  args: {
    label: "Email",
    name: "email",
    type: "email",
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

export const Hovered: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("textbox"));
  },
};

export const Focused: Story = {
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const WithDescription: Story = {
  args: {
    label: "Password",
    name: "password",
    type: "password",
    description: "Use 8–128 characters.",
  },
};

export const Invalid: Story = {
  args: {
    defaultValue: "taya@",
    validationBehavior: "aria",
    validate: validateEmail,
  },
};

export const InvalidFocused: Story = {
  args: {
    defaultValue: "taya@",
    validationBehavior: "aria",
    validate: validateEmail,
  },
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const InvalidWithDescription: Story = {
  args: {
    label: "Password",
    name: "password",
    type: "password",
    description: "Use 8–128 characters.",
    defaultValue: "abc",
    validationBehavior: "aria",
    validate: validatePassword,
  },
};

export const Disabled: Story = {
  args: {
    defaultValue: "taya@example.com",
    isDisabled: true,
  },
};

export const Filled: Story = {
  args: {
    variant: "filled",
  },
};

export const FilledFocused: Story = {
  args: {
    variant: "filled",
  },
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const FilledInvalid: Story = {
  args: {
    variant: "filled",
    defaultValue: "taya@",
    validationBehavior: "aria",
    validate: validateEmail,
  },
};
