import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, screen } from "storybook/test";
import { ArrowLeftIcon, CloseIcon, PlusIcon } from "../icons";
import { IconButtonLink } from "./icon-button-link";

const meta = {
  component: IconButtonLink,
  parameters: { controls: { exclude: ["children"] } },
  args: {
    href: "/collection",
    label: "Close",
    children: <CloseIcon />,
    variant: "tertiary",
  },
  argTypes: {
    variant: { control: "inline-radio", options: ["tertiary", "brand", "paper"] },
    size: { control: "inline-radio", options: ["md", "key"] },
  },
} satisfies Meta<typeof IconButtonLink>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, max-content)", gap: "1rem" }}>
      <IconButtonLink href="/collection" label="Close">
        <CloseIcon />
      </IconButtonLink>
      <IconButtonLink href="/history/new" label="Log what you're wearing" variant="brand">
        <PlusIcon />
      </IconButtonLink>
      <div style={{ padding: "1rem", background: "#f6c7dc" }}>
        <IconButtonLink href="/collection" label="Back to collection" variant="paper" size="key">
          <ArrowLeftIcon />
        </IconButtonLink>
      </div>
    </div>
  ),
};

export const Hovered: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("link"));
  },
};

export const Pressed: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.pointer({ keys: "[MouseLeft>]", target: canvas.getByRole("link") });
  },
};

export const FocusVisible: Story = {
  tags: TEST_ONLY,
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const WithTooltip: Story = {
  tags: TEST_ONLY,
  args: {
    label: "Back to collection",
    children: <ArrowLeftIcon />,
    variant: "paper",
    size: "key",
    tooltipPlacement: "bottom",
  },
  play: async ({ userEvent }) => {
    await userEvent.tab();

    await expect(await screen.findByRole("tooltip")).toHaveTextContent("Back to collection");
  },
};
