import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CloseIcon } from "../icons";
import { IconButtonLink } from "./icon-button-link";

const meta = {
  component: IconButtonLink,
  parameters: { controls: { exclude: ["children"] } },
  args: {
    href: "/collection",
    label: "Close",
    children: <CloseIcon />,
  },
} satisfies Meta<typeof IconButtonLink>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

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
