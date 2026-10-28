import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ButtonLink } from "./button-link";

const meta = {
  component: ButtonLink,
  args: {
    href: "/collection",
    children: "Back to your collection",
    variant: "primary",
  },
  argTypes: {
    children: { control: "text" },
    variant: { control: "inline-radio", options: ["primary", "secondary"] },
  },
} satisfies Meta<typeof ButtonLink>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, max-content)", gap: "1rem" }}>
      <ButtonLink href="/collection">Back to your collection</ButtonLink>
      <ButtonLink href="/collection" variant="secondary">
        Back to your collection
      </ButtonLink>
    </div>
  ),
};

export const PrimaryHovered: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("link"));
  },
};

export const PrimaryFocusVisible: Story = {
  tags: TEST_ONLY,
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};
