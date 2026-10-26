import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState, type ComponentProps } from "react";
import { fn } from "storybook/test";
import { ComboBox } from "./combo-box";

const FRAGRANCES = [
  { id: "oud-wood", label: "Oud Wood", description: "Tom Ford · Eau de Parfum (EDP)" },
  { id: "shaghaf-oud", label: "Shaghaf Oud", description: "Swiss Arabian · Eau de Parfum (EDP)" },
  { id: "kalemat", label: "Kalemat", description: "Arabian Oud · Unknown / Not specified" },
];

type SearchableComboBoxProps = ComponentProps<typeof ComboBox>;

function SearchableComboBox(args: SearchableComboBoxProps) {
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
}

const meta = {
  component: ComboBox,
  parameters: {
    // axe's experimental label-in-name rule counts an option's description as part of its label.
    a11y: {
      config: {
        rules: [
          { id: "target-size", enabled: true },
          { id: "label-content-name-mismatch", enabled: false },
        ],
      },
    },
    controls: {
      exclude: [
        "items",
        "action",
        "inputValue",
        "selectedId",
        "inputRef",
        "onInputChange",
        "onSelect",
      ],
    },
  },
  args: {
    label: "Fragrance",
    placeholder: "Search by brand or name",
    inputValue: "",
    items: [],
    emptyMessage: "Type at least 2 characters.",
    selectedId: null,
    action: { label: "Not in the list? Add it yourself", onAction: fn() },
    isLabelHidden: false,
    isLoading: false,
    variant: "underlined",
    onInputChange: fn(),
    onSelect: fn(),
  },
  argTypes: {
    variant: { control: "inline-radio", options: ["underlined", "filled"] },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "18rem", minHeight: "24rem" }}>
        <Story />
      </div>
    ),
  ],
  render: (args) => <SearchableComboBox {...args} />,
} satisfies Meta<typeof ComboBox>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div style={{ display: "grid", gap: "2rem" }}>
      <SearchableComboBox {...args} />
      <SearchableComboBox {...args} inputValue="Oud Wood" selectedId="oud-wood" />
      <SearchableComboBox
        {...args}
        errorMessage="Choose a fragrance from the list, or add it yourself."
      />
      <SearchableComboBox {...args} variant="filled" isLabelHidden />
      <SearchableComboBox
        {...args}
        variant="filled"
        isLabelHidden
        errorMessage="Choose a fragrance from the list, or add it yourself."
      />
    </div>
  ),
};

export const Focused: Story = {
  tags: TEST_ONLY,
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const TooShort: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("combobox"), "o");
  },
};

export const WithSuggestions: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("combobox"), "ou");
  },
};

export const Loading: Story = {
  tags: TEST_ONLY,
  args: { isLoading: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("combobox"), "ou");
  },
};

export const FilledFocused: Story = {
  tags: TEST_ONLY,
  args: { variant: "filled", isLabelHidden: true },
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};
