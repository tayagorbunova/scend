import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { fn } from "storybook/test";
import { SearchField } from "./search-field";

const meta = {
  component: SearchField,
  args: {
    label: "Search your collection",
    placeholder: "Search 24 fragrances",
    value: "",
    onChange: fn(),
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "24rem" }}>
        <Story />
      </div>
    ),
  ],
  render: function Render(args) {
    const [value, setValue] = useState(args.value);

    return (
      <SearchField
        {...args}
        value={value}
        onChange={(next) => {
          setValue(next);
          args.onChange(next);
        }}
      />
    );
  },
} satisfies Meta<typeof SearchField>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      <SearchField {...args} />
      <SearchField {...args} value="baccarat rouge" />
      <SearchField {...args} value="Mademoiselle Intense Extraordinaire Absolue Édition Limitée" />
    </div>
  ),
};

export const ClearPressed: Story = {
  tags: TEST_ONLY,
  args: { value: "rouge" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.pointer({
      keys: "[MouseLeft>]",
      target: canvas.getByRole("button", { name: "Clear search" }),
    });
  },
};

export const FocusVisible: Story = {
  tags: TEST_ONLY,
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const Hovered: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("searchbox"));
  },
};
