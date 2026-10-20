import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AvatarLink } from "./avatar-link";

const meta = {
  component: AvatarLink,
  args: {
    href: "/account",
    name: "Taya G.",
  },
} satisfies Meta<typeof AvatarLink>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Hovered: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("link"));
  },
};

export const Pressed: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.pointer({ keys: "[MouseLeft>]", target: canvas.getByRole("link") });
  },
};

export const FocusVisible: Story = {
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const LongName: Story = {
  args: {
    name: "Maximiliana Alexandrovna Konstantinopolskaya-Villanueva",
  },
  decorators: [
    (Story) => (
      <div style={{ width: "16rem" }}>
        <Story />
      </div>
    ),
  ],
};
