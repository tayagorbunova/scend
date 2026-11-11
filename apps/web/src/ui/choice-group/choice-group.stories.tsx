import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { fn } from "storybook/test";
import { ChoiceGroup, type ChoiceOption } from "./choice-group";

const WEATHER: ChoiceOption<string>[] = [
  { id: "sunny", label: "Sunny", emoji: "☀️", tint: "oklch(0.8906 0.1333 88.53)" },
  { id: "cloudy", label: "Cloudy", emoji: "☁️", tint: "oklch(0.9220 0.0132 251.56)" },
  { id: "rainy", label: "Rainy", emoji: "🌧️", tint: "oklch(0.8341 0.0625 247.85)" },
  { id: "snowy", label: "Snowy", emoji: "❄️", tint: "oklch(0.9548 0.0176 239.99)" },
  { id: "windy", label: "Windy", emoji: "🌬️", tint: "oklch(0.9130 0.0290 177.68)" },
];

const meta = {
  component: ChoiceGroup,
  parameters: { controls: { exclude: ["options", "selectedIds"] } },
  args: {
    label: "Weather",
    options: WEATHER,
    selectedIds: ["rainy"],
    onToggle: fn(),
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "24rem" }}>
        <Story />
      </div>
    ),
  ],
  render: function Render(args) {
    const [selectedIds, setSelectedIds] = useState(args.selectedIds);

    function toggle(id: string) {
      setSelectedIds((ids) =>
        ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id],
      );
      args.onToggle(id);
    }

    return <ChoiceGroup {...args} selectedIds={selectedIds} onToggle={toggle} />;
  },
} satisfies Meta<typeof ChoiceGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <ChoiceGroup {...args} selectedIds={[]} />
      <ChoiceGroup {...args} selectedIds={["sunny", "windy", "snowy"]} />
      <ChoiceGroup
        {...args}
        label="Wetter am Nachmittag, wenn die Sonne untergeht"
        options={[
          ...WEATHER,
          {
            id: "long",
            label: "Leichter Nieselregen mit Böen",
            emoji: "🌦️",
            tint: WEATHER[2]?.tint ?? "",
          },
        ]}
      />
    </div>
  ),
};

export const Hovered: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("button", { name: /Sunny/ }));
  },
};

export const Pressed: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.pointer({
      keys: "[MouseLeft>]",
      target: canvas.getByRole("button", { name: /Sunny/ }),
    });
  },
};

export const FocusVisible: Story = {
  tags: TEST_ONLY,
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};
