import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { Select } from "./select";

const CONCENTRATIONS = [
  { id: "unknown", label: "Unknown / Not specified" },
  { id: "eau_de_toilette", label: "Eau de Toilette (EDT)" },
  { id: "eau_de_parfum", label: "Eau de Parfum (EDP)" },
];

const meta = {
  component: Select,
  args: {
    label: "Concentration",
    items: CONCENTRATIONS,
    selectedId: "unknown",
    variant: "underlined",
    onSelect: fn(),
  },
  argTypes: {
    selectedId: {
      control: "inline-radio",
      options: CONCENTRATIONS.map((concentration) => concentration.id),
    },
    variant: { control: "inline-radio", options: ["underlined", "filled"] },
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

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div style={{ display: "grid", gap: "2rem" }}>
      <Select {...args} />
      <Select {...args} variant="filled" />
    </div>
  ),
};

export const Hovered: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("button"));
  },
};

export const FocusVisible: Story = {
  tags: TEST_ONLY,
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const Open: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button"));
  },
};

export const FilledFocusVisible: Story = {
  tags: TEST_ONLY,
  args: { variant: "filled" },
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};
