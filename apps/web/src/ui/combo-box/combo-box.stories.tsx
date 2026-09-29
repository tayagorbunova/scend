import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import ComboBox from "./combo-box";

const PERFUMES = [
  { id: "oud-wood", label: "Oud Wood", description: "Tom Ford · Eau de Parfum (EDP)" },
  { id: "shaghaf-oud", label: "Shaghaf Oud", description: "Swiss Arabian · Eau de Parfum (EDP)" },
  { id: "kalemat", label: "Kalemat", description: "Arabian Oud · Unknown / Not specified" },
];

const meta = {
  title: "UI/ComboBox",
  component: ComboBox,
  args: {
    label: "Perfume",
    description: "Search by brand or name",
    inputValue: "",
    options: [],
    emptyMessage: "Type at least 2 characters.",
    selectedKey: null,
    action: { label: "Not in the list? Add it yourself", onAction: () => {} },
    onInputChange: () => {},
    onSelect: () => {},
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
    const [selectedKey, setSelectedKey] = useState(args.selectedKey);

    let options = args.options;
    let action;

    if (inputValue.trim().length >= 2) {
      options = PERFUMES.filter((perfume) =>
        perfume.label.toLowerCase().includes(inputValue.trim().toLowerCase()),
      );
      action = args.action;
    }

    function changeInput(value: string) {
      setInputValue(value);
      setSelectedKey(null);
    }

    function select(id: string) {
      setSelectedKey(id);
      setInputValue(PERFUMES.find((perfume) => perfume.id === id)?.label ?? "");
    }

    return (
      <ComboBox
        {...args}
        inputValue={inputValue}
        options={options}
        action={action}
        selectedKey={selectedKey}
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
  args: {
    isLoading: true,
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("combobox"), "ou");
  },
};

export const Chosen: Story = {
  args: {
    inputValue: "Oud Wood",
    selectedKey: "oud-wood",
  },
};

export const Invalid: Story = {
  args: {
    errorMessage: "Choose a perfume from the list, or add it yourself.",
  },
};

export const Filled: Story = {
  args: {
    variant: "filled",
    isLabelHidden: true,
    placeholder: "Search by brand or name",
    description: undefined,
  },
};

export const FilledWithSuggestions: Story = {
  args: {
    variant: "filled",
    isLabelHidden: true,
    placeholder: "Search by brand or name",
    description: undefined,
    isLoading: true,
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("combobox"), "ou");
  },
};

export const FilledInvalid: Story = {
  args: {
    variant: "filled",
    isLabelHidden: true,
    placeholder: "Search by brand or name",
    description: undefined,
    errorMessage: "Choose a perfume from the list, or add it yourself.",
  },
};
