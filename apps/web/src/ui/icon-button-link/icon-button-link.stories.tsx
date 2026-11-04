import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CloseIcon, PlusIcon } from "../icons";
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
    variant: { control: "inline-radio", options: ["tertiary", "brand"] },
  },
} satisfies Meta<typeof IconButtonLink>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, max-content)", gap: "1rem" }}>
      <IconButtonLink href="/collection" label="Close">
        <CloseIcon />
      </IconButtonLink>
      <IconButtonLink href="/history/new" label="Log what you're wearing" variant="brand">
        <PlusIcon />
      </IconButtonLink>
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
