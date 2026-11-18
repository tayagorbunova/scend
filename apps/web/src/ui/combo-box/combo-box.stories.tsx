import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState, type ComponentProps } from "react";
import { expect, fn, screen } from "storybook/test";
import { ComboBox, type ComboBoxOption } from "./combo-box";

const FRAGRANCES: ComboBoxOption[] = [
  {
    id: "oud-wood",
    label: "Oud Wood",
    description: "Tom Ford · Eau de Parfum (EDP)",
    badge: { label: "In your collection", tone: "accent" },
  },
  {
    id: "shaghaf-oud",
    label: "Shaghaf Oud",
    description: "Swiss Arabian · Eau de Parfum (EDP)",
    badge: { label: "Draft in progress", tone: "warning" },
  },
  {
    id: "kalemat",
    label: "Kalemat",
    description: "Arabian Oud · Unknown / Not specified",
    badge: { label: "Added by you", tone: "neutral" },
  },
  { id: "oud-ispahan", label: "Oud Ispahan", description: "Dior · Eau de Parfum (EDP)" },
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
    // axe's label-in-name rule counts an option's description as part of its label.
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
    menuTrigger: "input",
    onInputChange: fn(),
    onSelect: fn(),
  },
  argTypes: {
    menuTrigger: { control: "inline-radio", options: ["input", "focus"] },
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
      <SearchableComboBox {...args} isLabelHidden />
      <SearchableComboBox
        {...args}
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

export const OptionFocusVisible: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("combobox"), "ou");
    await screen.findAllByRole("option");
    await userEvent.keyboard("{ArrowDown}");
  },
};

export const Loading: Story = {
  tags: TEST_ONLY,
  args: { isLoading: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("combobox"), "ou");
  },
};

export const LabelHiddenFocused: Story = {
  tags: TEST_ONLY,
  args: { isLabelHidden: true },
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const OpensOnFocus: Story = {
  tags: TEST_ONLY,
  args: { menuTrigger: "focus", inputValue: "Oud Wood", selectedId: "oud-wood" },
  play: async ({ userEvent }) => {
    await userEvent.tab();

    await expect(await screen.findByRole("listbox")).toBeVisible();
  },
};
