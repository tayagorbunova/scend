import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "./button";

const meta = {
  component: Button,
  args: {
    children: "Sign in",
    variant: "primary",
    size: "md",
    isDisabled: false,
    isPending: false,
  },
  argTypes: {
    children: { control: "text" },
    variant: {
      control: "inline-radio",
      options: ["primary", "brand", "secondary", "text", "quiet", "quiet-accent", "quiet-danger"],
    },
    size: { control: "inline-radio", options: ["md", "sm"] },
    isDisabled: { control: "boolean" },
    isPending: { control: "boolean" },
  },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

const hover: Story["play"] = async ({ canvas, userEvent }) => {
  await userEvent.hover(canvas.getByRole("button"));
};

const press: Story["play"] = async ({ canvas, userEvent }) => {
  await userEvent.pointer({ keys: "[MouseLeft>]", target: canvas.getByRole("button") });
};

const focusWithKeyboard: Story["play"] = async ({ userEvent }) => {
  await userEvent.tab();
};

const BRAND_ARGS = {
  variant: "brand",
  children: "Add fragrance",
} satisfies Story["args"];

const SECONDARY_ARGS = {
  variant: "secondary",
  children: "Create an account",
} satisfies Story["args"];

const TEXT_ARGS = {
  variant: "text",
  children: "Search again",
} satisfies Story["args"];

const QUIET_ARGS = {
  variant: "quiet",
  children: "Edit",
} satisfies Story["args"];

const QUIET_ACCENT_ARGS = {
  variant: "quiet-accent",
  children: "Create",
} satisfies Story["args"];

const QUIET_DANGER_ARGS = {
  variant: "quiet-danger",
  children: "Delete",
} satisfies Story["args"];

const SMALL_ARGS = {
  size: "sm",
  children: "Post",
} satisfies Story["args"];

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, max-content)", gap: "1rem" }}>
      <Button>Sign in</Button>
      <Button isDisabled>Sign in</Button>
      <Button isPending>Sign in</Button>
      <Button variant="brand">Add fragrance</Button>
      <Button variant="brand" isDisabled>
        Add fragrance
      </Button>
      <Button variant="brand" isPending>
        Add fragrance
      </Button>
      <Button variant="secondary">Create an account</Button>
      <Button variant="secondary" isDisabled>
        Create an account
      </Button>
      <Button variant="secondary" isPending>
        Create an account
      </Button>
      <Button variant="text">Search again</Button>
      <Button variant="text" isDisabled>
        Search again
      </Button>
      <Button variant="text" isPending>
        Search again
      </Button>
      <Button variant="text" size="sm">
        Cancel
      </Button>
      <Button variant="text" size="sm" isDisabled>
        Cancel
      </Button>
      <Button variant="text" size="sm" isPending>
        Cancel
      </Button>
      <Button size="sm">Post</Button>
      <Button size="sm" isDisabled>
        Post
      </Button>
      <Button size="sm" isPending>
        Post
      </Button>
      <Button variant="secondary" size="sm">
        Cancel
      </Button>
      <Button variant="secondary" size="sm" isDisabled>
        Cancel
      </Button>
      <Button variant="secondary" size="sm" isPending>
        Cancel
      </Button>
      <Button variant="quiet">Edit</Button>
      <Button variant="quiet" isDisabled>
        Edit
      </Button>
      <Button variant="quiet" isPending>
        Edit
      </Button>
      <Button variant="quiet-accent">Create</Button>
      <Button variant="quiet-accent" isDisabled>
        Create
      </Button>
      <Button variant="quiet-accent" isPending>
        Create
      </Button>
      <Button variant="quiet-danger">Delete</Button>
      <Button variant="quiet-danger" isDisabled>
        Delete
      </Button>
      <Button variant="quiet-danger" isPending>
        Delete
      </Button>
    </div>
  ),
};

export const PrimaryHovered: Story = {
  tags: TEST_ONLY,
  play: hover,
};

export const PrimaryPressed: Story = {
  tags: TEST_ONLY,
  play: press,
};

export const PrimaryFocusVisible: Story = {
  tags: TEST_ONLY,
  play: focusWithKeyboard,
};

export const BrandHovered: Story = {
  tags: TEST_ONLY,
  args: BRAND_ARGS,
  play: hover,
};

export const BrandPressed: Story = {
  tags: TEST_ONLY,
  args: BRAND_ARGS,
  play: press,
};

export const BrandFocusVisible: Story = {
  tags: TEST_ONLY,
  args: BRAND_ARGS,
  play: focusWithKeyboard,
};

export const SecondaryHovered: Story = {
  tags: TEST_ONLY,
  args: SECONDARY_ARGS,
  play: hover,
};

export const SecondaryPressed: Story = {
  tags: TEST_ONLY,
  args: SECONDARY_ARGS,
  play: press,
};

export const SecondaryFocusVisible: Story = {
  tags: TEST_ONLY,
  args: SECONDARY_ARGS,
  play: focusWithKeyboard,
};

export const TextHovered: Story = {
  tags: TEST_ONLY,
  args: TEXT_ARGS,
  play: hover,
};

export const TextPressed: Story = {
  tags: TEST_ONLY,
  args: TEXT_ARGS,
  play: press,
};

export const TextFocusVisible: Story = {
  tags: TEST_ONLY,
  args: TEXT_ARGS,
  play: focusWithKeyboard,
};

export const SmallHovered: Story = {
  tags: TEST_ONLY,
  args: SMALL_ARGS,
  play: hover,
};

export const SmallPressed: Story = {
  tags: TEST_ONLY,
  args: SMALL_ARGS,
  play: press,
};

export const SmallFocusVisible: Story = {
  tags: TEST_ONLY,
  args: SMALL_ARGS,
  play: focusWithKeyboard,
};

export const QuietHovered: Story = {
  tags: TEST_ONLY,
  args: QUIET_ARGS,
  play: hover,
};

export const QuietPressed: Story = {
  tags: TEST_ONLY,
  args: QUIET_ARGS,
  play: press,
};

export const QuietFocusVisible: Story = {
  tags: TEST_ONLY,
  args: QUIET_ARGS,
  play: focusWithKeyboard,
};

export const QuietDangerHovered: Story = {
  tags: TEST_ONLY,
  args: QUIET_DANGER_ARGS,
  play: hover,
};

export const QuietDangerPressed: Story = {
  tags: TEST_ONLY,
  args: QUIET_DANGER_ARGS,
  play: press,
};

export const QuietDangerFocusVisible: Story = {
  tags: TEST_ONLY,
  args: QUIET_DANGER_ARGS,
  play: focusWithKeyboard,
};

export const QuietAccentHovered: Story = {
  tags: TEST_ONLY,
  args: QUIET_ACCENT_ARGS,
  play: hover,
};

export const QuietAccentPressed: Story = {
  tags: TEST_ONLY,
  args: QUIET_ACCENT_ARGS,
  play: press,
};

export const QuietAccentFocusVisible: Story = {
  tags: TEST_ONLY,
  args: QUIET_ACCENT_ARGS,
  play: focusWithKeyboard,
};
