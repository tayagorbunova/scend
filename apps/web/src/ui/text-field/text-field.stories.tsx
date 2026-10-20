import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { TextField } from "./text-field";

const meta = {
  component: TextField,
  args: {
    label: "Email",
    name: "email",
    type: "email",
  },
  decorators: [
    (Story) => (
      <form
        style={{ maxWidth: "var(--size-field-max-width)" }}
        onSubmit={(event) => event.preventDefault()}
      >
        <Story />
      </form>
    ),
  ],
} satisfies Meta<typeof TextField>;

export default meta;

type Story = StoryObj<typeof meta>;

function validateEmail(value: string) {
  if (value.includes("@")) {
    return null;
  }

  return "Enter an email address, like name@example.com.";
}

const submitForm: Story["play"] = ({ canvas }) => {
  canvas.getByRole<HTMLInputElement>("textbox").form?.requestSubmit();
};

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
    description: "At least 8 characters.",
  },
};

export const ReadOnly: Story = {
  args: {
    isReadOnly: true,
  },
};

export const InvalidFocused: Story = {
  args: {
    validate: validateEmail,
  },
  play: submitForm,
};

export const Invalid: Story = {
  args: {
    validate: validateEmail,
  },
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole<HTMLInputElement>("textbox").form?.requestSubmit();
    await userEvent.tab();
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
    validate: validateEmail,
  },
  play: submitForm,
};
