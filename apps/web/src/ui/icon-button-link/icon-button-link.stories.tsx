import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import IconButtonLink from "./icon-button-link";

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

const meta = {
  title: "UI/IconButtonLink",
  component: IconButtonLink,
  args: {
    href: "/collection",
    label: "Close",
    children: <CloseIcon />,
  },
} satisfies Meta<typeof IconButtonLink>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Tertiary: Story = {};

export const FocusVisible: Story = {
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};
