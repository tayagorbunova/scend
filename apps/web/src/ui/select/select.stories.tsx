import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Select from "./select";

const meta = {
  title: "UI/Select",
  component: Select,
  args: {
    label: "Concentration",
    items: [
      { id: "unknown", label: "Not sure" },
      { id: "eau_de_toilette", label: "Eau de toilette" },
      { id: "eau_de_parfum", label: "Eau de parfum" },
    ],
    selectedKey: "unknown",
    onSelectionChange: () => {},
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "15rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Select>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Hovered: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("button"));
  },
};

export const FocusVisible: Story = {
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const Open: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button"));
  },
};

export const Filled: Story = {
  args: {
    variant: "filled",
  },
};

export const FilledFocusVisible: Story = {
  args: {
    variant: "filled",
  },
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};
