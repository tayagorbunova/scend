import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { Select } from "./select";

const meta = {
  component: Select,
  args: {
    label: "Concentration",
    items: [
      { id: "unknown", label: "Unknown / Not specified" },
      { id: "eau_de_toilette", label: "Eau de Toilette (EDT)" },
      { id: "eau_de_parfum", label: "Eau de Parfum (EDP)" },
    ],
    selectedId: "unknown",
    onSelect: fn(),
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "18rem", minHeight: "14rem" }}>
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
  args: { variant: "filled" },
};

export const FilledFocusVisible: Story = {
  args: { variant: "filled" },
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};
