import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fn } from "storybook/test";
import { IndexTabs, type IndexTabOption } from "./index-tabs";

const SECTIONS: IndexTabOption<string>[] = [
  { id: "diary", label: "Diary" },
  { id: "log", label: "Log" },
];

const MANY: IndexTabOption<string>[] = [
  ...SECTIONS,
  { id: "notes", label: "Notes de tête" },
  { id: "photos", label: "写真" },
];

const BAND = "#f2c9dc";

const meta = {
  component: IndexTabs,
  parameters: { controls: { exclude: ["options", "selectedId", "children"] } },
  args: {
    label: "Sections",
    options: SECTIONS,
    selectedId: "diary",
    onSelect: fn(),
  },
  render: function Render(args) {
    const [selectedId, setSelectedId] = useState(args.selectedId);

    function select(id: string) {
      setSelectedId(id);
      args.onSelect(id);
    }

    return (
      <div style={{ maxWidth: "30rem", background: BAND, paddingTop: "1.5rem" }}>
        <IndexTabs {...args} selectedId={selectedId} onSelect={select}>
          <p style={{ padding: "1.5rem", background: "var(--color-surface)" }}>
            The {selectedId} tab&apos;s content.
          </p>
        </IndexTabs>
      </div>
    );
  },
} satisfies Meta<typeof IndexTabs>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem", maxWidth: "30rem" }}>
      {[
        { label: "First open", options: SECTIONS, selectedId: "diary" },
        { label: "Second open", options: SECTIONS, selectedId: "log" },
        { label: "Many, long and other scripts", options: MANY, selectedId: "photos" },
      ].map((state) => (
        <section
          key={state.label}
          aria-label={state.label}
          style={{ background: BAND, paddingTop: "1rem" }}
        >
          <IndexTabs {...args} options={state.options} selectedId={state.selectedId}>
            <p style={{ padding: "1rem", background: "var(--color-surface)" }}>Content</p>
          </IndexTabs>
        </section>
      ))}
    </div>
  ),
};

export const Hovered: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("tab", { name: "Log" }));
  },
};

export const FocusVisible: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();

    await expect(canvas.getByRole("tab", { name: "Diary" })).toHaveFocus();
  },
};

export const ArrowKeysSwitchTabs: Story = {
  tags: TEST_ONLY,
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");

    await expect(canvas.getByRole("tab", { name: "Log" })).toHaveAttribute("aria-selected", "true");
    await expect(args.onSelect).toHaveBeenCalledWith("log");
  },
};
