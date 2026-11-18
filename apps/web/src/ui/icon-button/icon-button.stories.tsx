import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CheckIcon } from "../icons";
import { IconButton } from "./icon-button";

const meta = {
  component: IconButton,
  parameters: { controls: { exclude: ["children", "tooltipPlacement", "ref"] } },
  args: {
    label: "Save",
    children: <CheckIcon />,
    variant: "tertiary",
    size: "md",
    isDisabled: false,
    isPending: false,
  },
  argTypes: {
    variant: { control: "inline-radio", options: ["tertiary", "brand", "danger", "ghost"] },
    size: { control: "inline-radio", options: ["md", "sm"] },
    isDisabled: { control: "boolean" },
    isPending: { control: "boolean" },
  },
} satisfies Meta<typeof IconButton>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, max-content)", gap: "1rem" }}>
      <IconButton label="Save">
        <CheckIcon />
      </IconButton>
      <IconButton label="Save" variant="brand">
        <CheckIcon />
      </IconButton>
      <IconButton label="Save" variant="danger">
        <CheckIcon />
      </IconButton>
      <IconButton label="Save" variant="ghost">
        <CheckIcon />
      </IconButton>
      <IconButton label="Save" isDisabled>
        <CheckIcon />
      </IconButton>
      <IconButton label="Save" variant="brand" isPending>
        <CheckIcon />
      </IconButton>
      <IconButton label="Save" size="sm">
        <CheckIcon />
      </IconButton>
      <IconButton label="Save" variant="ghost" size="sm">
        <CheckIcon />
      </IconButton>
    </div>
  ),
};

export const Hovered: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("button"));
  },
};

export const Pressed: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.pointer({ keys: "[MouseLeft>]", target: canvas.getByRole("button") });
  },
};

export const FocusVisible: Story = {
  tags: TEST_ONLY,
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const GhostHovered: Story = {
  tags: TEST_ONLY,
  args: { variant: "ghost" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("button"));
  },
};

export const BrandHovered: Story = {
  tags: TEST_ONLY,
  args: { variant: "brand" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("button"));
  },
};

export const DangerHovered: Story = {
  tags: TEST_ONLY,
  args: { variant: "danger" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("button"));
  },
};

export const GhostFocusVisible: Story = {
  tags: TEST_ONLY,
  args: { variant: "ghost" },
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const SmallFocusVisible: Story = {
  tags: TEST_ONLY,
  args: { size: "sm" },
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const WithTooltip: Story = {
  tags: TEST_ONLY,
  args: { tooltipPlacement: "top" },
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};
