import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { BinIcon, CheckIcon, PencilIcon, PlusIcon } from "../icons";
import { IconButton } from "./icon-button";

const meta = {
  component: IconButton,
  parameters: { controls: { exclude: ["children", "tooltipPlacement", "ref"] } },
  args: {
    label: "Save",
    children: <CheckIcon />,
    variant: "tertiary",
    size: "md",
    iconSize: "md",
    isDisabled: false,
    isPending: false,
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: [
        "tertiary",
        "secondary-danger",
        "brand",
        "ghost",
        "overlay",
        "paper",
        "paper-danger",
      ],
    },
    size: { control: "inline-radio", options: ["md", "sm", "xs", "key"] },
    iconSize: { control: "inline-radio", options: ["md", "lg"] },
    isDisabled: { control: "boolean" },
    isPending: { control: "boolean" },
  },
} satisfies Meta<typeof IconButton>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

const OVERLAY_BACKDROP = {
  display: "grid",
  placeItems: "center",
  width: "4rem",
  height: "4rem",
  borderRadius: "var(--radius-xs)",
  background: "linear-gradient(#f4845f, #8fb8d9)",
};

const PAPER_BACKDROP = {
  display: "flex",
  gap: "0.5rem",
  padding: "1rem",
  background: "#f6c7dc",
};

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, max-content)", gap: "1rem" }}>
      <IconButton label="Save">
        <CheckIcon />
      </IconButton>
      <IconButton label="Delete" variant="secondary-danger">
        <BinIcon />
      </IconButton>
      <IconButton label="Save" variant="brand">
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
      <IconButton label="Add" size="sm" iconSize="lg">
        <PlusIcon />
      </IconButton>
      <IconButton label="Save" size="xs">
        <CheckIcon />
      </IconButton>
      <div style={OVERLAY_BACKDROP}>
        <IconButton label="Remove photo" variant="overlay" size="xs">
          <BinIcon />
        </IconButton>
      </div>
      <div style={{ ...OVERLAY_BACKDROP, background: "var(--color-surface)" }}>
        <IconButton label="Remove photo" variant="overlay" size="xs">
          <BinIcon />
        </IconButton>
      </div>
      <div style={OVERLAY_BACKDROP}>
        <IconButton label="Remove photo" variant="overlay" size="xs" isDisabled>
          <BinIcon />
        </IconButton>
      </div>
      <div style={PAPER_BACKDROP}>
        <IconButton label="Edit stamp" variant="paper" size="key">
          <PencilIcon />
        </IconButton>
        <IconButton label="Delete stamp" variant="paper-danger" size="key">
          <BinIcon />
        </IconButton>
        <IconButton label="Delete stamp" variant="paper-danger" size="key" isDisabled>
          <BinIcon />
        </IconButton>
      </div>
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

export const OverlayHovered: Story = {
  tags: TEST_ONLY,
  args: { variant: "overlay", size: "xs", label: "Remove photo", children: <BinIcon /> },
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("button"));
  },
};

export const OverlayFocusVisible: Story = {
  tags: TEST_ONLY,
  args: { variant: "overlay", size: "xs", label: "Remove photo", children: <BinIcon /> },
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const PaperHovered: Story = {
  tags: TEST_ONLY,
  args: { variant: "paper", size: "key", label: "Edit stamp", children: <PencilIcon /> },
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("button"));
  },
};

export const PaperDangerHovered: Story = {
  tags: TEST_ONLY,
  args: { variant: "paper-danger", size: "key", label: "Delete stamp", children: <BinIcon /> },
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("button"));
  },
};

export const PaperFocusVisible: Story = {
  tags: TEST_ONLY,
  args: { variant: "paper-danger", size: "key", label: "Delete stamp", children: <BinIcon /> },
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
