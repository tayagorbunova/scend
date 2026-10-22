import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { fn } from "storybook/test";
import { ComboBox } from "./combo-box";

const FRAGRANCES = [
  { id: "oud-wood", label: "Oud Wood", description: "Tom Ford · Eau de Parfum (EDP)" },
  { id: "shaghaf-oud", label: "Shaghaf Oud", description: "Swiss Arabian · Eau de Parfum (EDP)" },
  { id: "kalemat", label: "Kalemat", description: "Arabian Oud · Unknown / Not specified" },
];

const meta = {
  component: ComboBox,
  parameters: {
    // axe's experimental label-in-name rule counts an option's description as part of its label.
    a11y: { config: { rules: [{ id: "label-content-name-mismatch", enabled: false }] } },
  },
  args: {
    label: "Fragrance",
    placeholder: "Search by brand or name",
    inputValue: "",
    items: [],
    emptyMessage: "Type at least 2 characters.",
    selectedId: null,
    action: { label: "Not in the list? Add it yourself", onAction: fn() },
    onInputChange: fn(),
    onSelect: fn(),
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "18rem", minHeight: "24rem" }}>
        <Story />
      </div>
    ),
  ],
  render: function Render(args) {
    const [inputValue, setInputValue] = useState(args.inputValue);
    const [selectedId, setSelectedId] = useState(args.selectedId);
    const query = inputValue.trim().toLowerCase();
    let items = args.items;
    let action;

    if (query.length >= 2) {
      items = FRAGRANCES.filter((fragrance) => fragrance.label.toLowerCase().includes(query));
      action = args.action;
    }

    function changeInput(value: string) {
      setInputValue(value);
      setSelectedId(null);
    }

    function select(id: string) {
      setSelectedId(id);
      setInputValue(FRAGRANCES.find((fragrance) => fragrance.id === id)?.label ?? "");
    }

    return (
      <ComboBox
        {...args}
        inputValue={inputValue}
        items={items}
        action={action}
        selectedId={selectedId}
        onInputChange={changeInput}
        onSelect={select}
      />
    );
  },
} satisfies Meta<typeof ComboBox>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Focused: Story = {
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const TooShort: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("combobox"), "o");
  },
};

export const WithSuggestions: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("combobox"), "ou");
  },
};

export const Loading: Story = {
  args: { isLoading: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("combobox"), "ou");
  },
};

export const Chosen: Story = {
  args: { inputValue: "Oud Wood", selectedId: "oud-wood" },
};

export const Invalid: Story = {
  args: { errorMessage: "Choose a fragrance from the list, or add it yourself." },
};

export const Filled: Story = {
  args: { variant: "filled", isLabelHidden: true },
};

export const FilledFocused: Story = {
  args: { variant: "filled", isLabelHidden: true },
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const FilledInvalid: Story = {
  args: {
    variant: "filled",
    isLabelHidden: true,
    errorMessage: "Choose a fragrance from the list, or add it yourself.",
  },
};
