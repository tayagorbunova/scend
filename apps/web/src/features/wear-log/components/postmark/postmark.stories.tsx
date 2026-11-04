import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Postmark } from "./postmark";

const SHAPES = [
  { shape: "ring", width: "5rem" },
  { shape: "oval", width: "6.25rem" },
  { shape: "box", width: "6.25rem" },
  { shape: "scallop", width: "6.25rem" },
] as const;

const TEXTS = [
  { label: "Short text", weekday: "MONDAY", day: "4 MAY" },
  { label: "Long text", weekday: "WEDNESDAY", day: "30 SEPT" },
];

const meta = {
  component: Postmark,
  parameters: { controls: { disable: true } },
  args: { shape: "ring", weekday: "SUNDAY", day: "1 NOV", year: "2026" },
  decorators: [
    (Story) => (
      <div style={{ color: "#28305e" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Postmark>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  decorators: [
    (Story) => (
      <div style={{ width: "6.25rem" }}>
        <Story />
      </div>
    ),
  ],
};

export const States: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "2rem" }}>
      {TEXTS.map((text) => (
        <section
          key={text.label}
          aria-label={text.label}
          style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "2rem" }}
        >
          {SHAPES.map((shape) => (
            <div key={shape.shape} style={{ width: shape.width }}>
              <Postmark {...args} shape={shape.shape} weekday={text.weekday} day={text.day} />
            </div>
          ))}
        </section>
      ))}
    </div>
  ),
};
