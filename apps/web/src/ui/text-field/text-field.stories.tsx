import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { TextField } from "./text-field";

const meta = {
  component: TextField,
  args: {
    label: "Email",
    name: "email",
    type: "email",
    description: "",
    variant: "underlined",
    isReadOnly: false,
  },
  argTypes: {
    variant: { control: "inline-radio", options: ["underlined", "filled"] },
    isReadOnly: { control: "boolean" },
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

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div style={{ display: "grid", gap: "2rem" }}>
      <TextField {...args} />
      <TextField
        {...args}
        label="Password"
        name="password"
        type="password"
        description="At least 8 characters."
      />
      <TextField {...args} isReadOnly />
      <TextField {...args} variant="filled" />
    </div>
  ),
};

export const Hovered: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("textbox"));
  },
};

export const Focused: Story = {
  tags: TEST_ONLY,
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const InvalidFocused: Story = {
  tags: TEST_ONLY,
  args: {
    validate: validateEmail,
  },
  play: submitForm,
};

export const Invalid: Story = {
  tags: TEST_ONLY,
  args: {
    validate: validateEmail,
  },
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole<HTMLInputElement>("textbox").form?.requestSubmit();
    await userEvent.tab();
  },
};

export const FilledFocused: Story = {
  tags: TEST_ONLY,
  args: {
    variant: "filled",
  },
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const FilledInvalid: Story = {
  tags: TEST_ONLY,
  args: {
    variant: "filled",
    validate: validateEmail,
  },
  play: submitForm,
};
